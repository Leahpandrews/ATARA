// Canonical capture + interpretation pipeline.
// Shared by the captureThought backend endpoint (and future integrations:
// Siri, share sheet, email forward, Plaud/Notion imports). The interactive
// Quick Capture UI runs its own copy of this prompt in the browser because it
// needs the intermediate AI result for the review/clarify steps before saving.

export const CAPTURE_SOURCES = [
  "atara_app",
  "web_text",
  "web_voice",
  "photo_upload",
  "file_upload",
  "ios_siri",
  "ios_shortcut",
  "ios_action_button",
  "ios_lock_screen",
  "ios_control_center",
  "ios_widget",
  "share_sheet",
  "chrome_extension",
  "android_assistant",
  "android_app_action",
  "android_quick_settings",
  "android_widget",
  "android_shortcut",
  "plaud_import",
  "notion_import",
  "email_forward",
  "other",
];

export const PROCESSING_STATUSES = [
  "draft",
  "processing",
  "needs_review",
  "confirmed",
  "failed",
];

export function buildCapturePrompt({
  text = "",
  photoUrl = "",
  fileUrl = "",
  categories = [],
  tagCount = 3,
  defaultBrain = "auto",
  defaultCategory = "",
}) {
  const brainInstruction =
    defaultBrain !== "auto"
      ? `must be "${defaultBrain}"`
      : `one of "THINK" (ideas/creative), "DO" (tasks/reminders), "REMEMBER" (memories/milestones), or "TRACK" (things you're monitoring over time — mood, habits, workouts, symptoms, sleep, water intake)`;

  const prompt = `You are an AI assistant for a "Second Brain" app. Analyze this thought and determine which brain it belongs to.
${photoUrl ? "The user attached a photo. Look at it carefully and treat what's in the photo as the thought." : ""}
${(text || "").trim() ? `Additional notes from the user: "${text}"` : ""}

Respond with JSON containing:
- brain_type: ${brainInstruction}
- title: a short title (max 60 chars)
- content: ${photoUrl ? "a 1-3 sentence description of what's in the photo" : "the user's thought, lightly cleaned up but preserving their meaning"}
- summary: a one-sentence summary of what to do with it
- tags: an array of ${tagCount} short tag${tagCount === 1 ? "" : "s"}${tagCount === 0 ? " (empty array)" : ""}
- actions: an array of 1-2 suggested next actions
- category: ${defaultCategory ? `use "${defaultCategory}" as the category` : `pick the single best-fitting category name from the user's categories below (an empty string if none fit). User's categories: ${categories.length ? categories.join(", ") : "(none yet)"}`}
- is_calendar_event: true if this thought refers to something that happens on a specific date/time — appointments, first day of school, meetings, FLIGHTS, TRIPS, TRAVEL, deadlines, concerts, birthdays, etc. ANY time the user mentions a date or a scheduled occurrence, this is true, regardless of brain_type. A flight "for aug 6" is a calendar event (it departs on a date). Only false if there is genuinely no date/time element at all.
- is_task: true if this thought involves something the user needs to DO as preparation or action (book a flight, buy supplies, call someone, prepare, finish). A flight itself is an event; booking it is a task. Both flags can be true at once.
- needs_clarification: true ONLY if a date/time is genuinely ambiguous or missing AND you cannot confidently pick a date (e.g. the user mentioned a flight but gave no date at all, or a date like "next month" without enough detail to pin down a day). Set to false (the default) whenever a reasonable date can be inferred.
- clarification_question: a short, friendly question for the user, only when needs_clarification is true (e.g. "When is your Indiana flight?"). Empty string otherwise.
- scheduled_event: if is_calendar_event is true AND needs_clarification is false, propose the schedule using the date the user mentioned. TODAY IS ${new Date().toISOString().slice(0, 10)}. If the user mentions a date without a year, use the CURRENT year if that month/day is still upcoming, otherwise use NEXT year (e.g. today, "august 6" -> 2026-08-06 since August is still ahead, but "january 6" -> 2027-01-06 since January already passed). NEVER use a past year. Provide start and end as ISO 8601 strings in local time (e.g. "2026-08-06T09:00:00"). Use a 1-hour block if a time makes sense, all-day if no specific time is given. Set all_day to true only if no specific time is given. If is_calendar_event is false or needs_clarification is true, set to null.
- related_tasks: 1-3 short prep/follow-up task titles that naturally accompany this event or thought (e.g. "buy school supplies" for first day of school, "book flight" for a trip). Empty array if none apply.`;

  const response_json_schema = {
    type: "object",
    properties: {
      brain_type: { type: "string", enum: ["THINK", "DO", "REMEMBER", "TRACK"] },
      title: { type: "string" },
      content: { type: "string" },
      summary: { type: "string" },
      tags: { type: "array", items: { type: "string" } },
      actions: { type: "array", items: { type: "string" } },
      category: { type: "string" },
      is_calendar_event: { type: "boolean" },
      is_task: { type: "boolean" },
      needs_clarification: { type: "boolean" },
      clarification_question: { type: "string" },
      related_tasks: { type: "array", items: { type: "string" } },
      scheduled_event: {
        type: "object",
        properties: {
          start: { type: "string" },
          end: { type: "string" },
          all_day: { type: "boolean" },
        },
      },
    },
    required: [
      "brain_type", "title", "content", "summary", "tags", "actions", "category",
      "is_calendar_event", "is_task", "needs_clarification", "clarification_question",
      "related_tasks", "scheduled_event",
    ],
  };

  return { prompt, response_json_schema };
}

// Runs the full pipeline: dedupe by external source id -> interpret -> persist.
// `base44` is a user-scoped client (createClientFromRequest) so records are
// owned by the calling user and RLS applies.
export async function runCapturePipeline(base44, input) {
  const {
    text = "",
    photoUrl = "",
    fileUrl = "",
    fileName = "",
    fileType = "",
    captureSource = "web_text",
    externalSourceId = "",
    confirm = true,
    autoCalendar = true,
    reminderEnabled = false,
    tagCount = 3,
    defaultBrain = "auto",
    defaultCategory = "",
    categories = [],
    devicePlatform = "",
    sourceContext = "",
    requestedAction = "",
    timestamp = "",
  } = input;

  // Combine device/platform/timestamp/context into a single traceable blob.
  const ctx = {};
  if (sourceContext) {
    try {
      Object.assign(ctx, typeof sourceContext === "string" ? JSON.parse(sourceContext) : sourceContext);
    } catch (e) {
      ctx.note = String(sourceContext);
    }
  }
  if (devicePlatform) ctx.device_platform = devicePlatform;
  if (timestamp) ctx.original_timestamp = timestamp;
  const sourceContextStored = Object.keys(ctx).length ? JSON.stringify(ctx) : "";

  // Idempotent imports: never save the same external content twice.
  if (externalSourceId) {
    try {
      const existing = await base44.entities.BrainDump.filter({ external_source_id: externalSourceId });
      if (existing && existing.length) {
        return { brainDump: existing[0], deduped: true, organized: null, calendarEvent: null };
      }
    } catch (e) {
      // fall through to normal capture
    }
  }

  const { prompt, response_json_schema } = buildCapturePrompt({
    text, photoUrl, fileUrl, categories, tagCount, defaultBrain, defaultCategory,
  });

  let organized;
  try {
    const llmRes = await base44.integrations.Core.InvokeLLM({
      prompt,
      file_urls: photoUrl || fileUrl ? [photoUrl, fileUrl].filter(Boolean) : undefined,
      response_json_schema,
    });
    organized = typeof llmRes === "string" ? JSON.parse(llmRes) : llmRes;
  } catch (err) {
    // Never lose the raw input — persist as failed so the user can retry.
    const failed = await base44.entities.BrainDump.create({
      title: (text || "").slice(0, 50) || (photoUrl ? "Photo capture" : "Untitled"),
      content: text || "",
      brain_type: "THINK",
      capture_source: captureSource,
      external_source_id: externalSourceId,
      processing_status: "failed",
      photo_url: photoUrl || "",
      original_content: text || "",
      failure_reason: (err && err.message) || "AI interpretation failed",
      last_saved_at: new Date().toISOString(),
      source_context: sourceContextStored,
      requested_action: requestedAction || "",
    });
    return { brainDump: failed, organized: null, calendarEvent: null, failed: true };
  }

  const status = confirm ? "confirmed" : "needs_review";
  const brainDump = await base44.entities.BrainDump.create({
    title: organized.title,
    content: organized.content || text,
    brain_type: organized.brain_type,
    category: organized.category || "",
    tags: (organized.tags || []).join(", "),
    actions: (organized.actions || []).join("|||"),
    ai_summary: organized.summary,
    photo_url: photoUrl || "",
    capture_source: captureSource,
    external_source_id: externalSourceId,
    processing_status: status,
    original_content: text || "",
    last_saved_at: new Date().toISOString(),
    source_context: sourceContextStored,
    requested_action: requestedAction || "",
  });

  let calendarEvent = null;
  if (confirm && organized.is_calendar_event && organized.scheduled_event && autoCalendar !== false) {
    try {
      calendarEvent = await base44.entities.CalendarEvent.create({
        title: organized.title,
        description: organized.summary,
        start_datetime: organized.scheduled_event.start,
        end_datetime: organized.scheduled_event.end,
        all_day: !!organized.scheduled_event.all_day,
        brain_type: organized.brain_type,
      });
    } catch (e) {
      // calendar save failure is non-fatal
    }
  }

  if (confirm && organized.is_task && reminderEnabled && brainDump && brainDump.id) {
    try {
      const remindAt =
        (organized.scheduled_event && organized.scheduled_event.start) ||
        new Date(Date.now() + 60 * 60 * 1000).toISOString();
      await base44.entities.Reminder.create({
        brain_dump_id: brainDump.id,
        title: organized.title,
        remind_at: remindAt,
        status: "pending",
      });
    } catch (e) {
      // reminder save failure is non-fatal
    }
  }

  if (fileUrl && brainDump && brainDump.id) {
    try {
      await base44.entities.Attachment.create({
        brain_dump_id: brainDump.id,
        name: fileName || "Attached file",
        kind: "file",
        file_url: fileUrl,
        source: "upload",
        content_type: fileType,
      });
    } catch (e) {
      // attachment save failure is non-fatal
    }
  }

  return { brainDump, organized, calendarEvent, deduped: false };
}