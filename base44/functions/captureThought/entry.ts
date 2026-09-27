import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { runCapturePipeline, CAPTURE_SOURCES } from "../../shared/capturePipeline.ts";
import { reserveUsage } from "../../shared/entitlementCheck.ts";

// Secure, user-authenticated entry point to the capture + interpretation
// pipeline. Future integrations (Siri, share sheet, email forward, Plaud/Notion
// imports) call this instead of re-implementing the AI logic. Runs as the
// calling user so records are owned by them and RLS applies.
//
// POST body:
//   text?, photo_url?, file_url?, file_name?, file_type?,
//   capture_source?, external_source_id?, confirm?,
//   auto_calendar?, reminder_enabled?, tag_count?, default_brain?,
//   default_category?, categories?,
//   device_platform?, source_context?, requested_action?, timestamp?
// Returns: { brainDump, organized, calendarEvent, deduped, failed }
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const {
      text,
      photo_url: photoUrl,
      file_url: fileUrl,
      file_name: fileName,
      file_type: fileType,
      capture_source: captureSource,
      external_source_id: externalSourceId,
      confirm,
      auto_calendar: autoCalendar,
      reminder_enabled: reminderEnabled,
      tag_count: tagCount,
      default_brain: defaultBrain,
      default_category: defaultCategory,
      categories = [],
      device_platform: devicePlatform,
      source_context: sourceContext,
      requested_action: requestedAction,
      timestamp,
    } = body;

    if (!text && !photoUrl && !fileUrl) {
      return Response.json(
        { error: "Nothing to capture — provide text, photo_url, or file_url." },
        { status: 400 }
      );
    }

    // Photo/file analysis is metered under photo_doc; text-only is free.
    // Reserve atomically before the pipeline to prevent concurrent over-limit.
    if (photoUrl || fileUrl) {
      const reservation = await reserveUsage(base44.asServiceRole, user.id, "photo_doc", 1);
      if (!reservation.reserved) {
        return Response.json({ error: "limit_reached", reason: reservation.reason }, { status: 403 });
      }
    }

    const result = await runCapturePipeline(base44, {
      text: text || "",
      photoUrl: photoUrl || "",
      fileUrl: fileUrl || "",
      fileName: fileName || "",
      fileType: fileType || "",
      captureSource: CAPTURE_SOURCES.includes(captureSource) ? captureSource : "web_text",
      externalSourceId: externalSourceId || "",
      confirm: confirm !== false,
      autoCalendar: autoCalendar !== false,
      reminderEnabled: !!reminderEnabled,
      tagCount,
      defaultBrain,
      defaultCategory,
      categories,
      devicePlatform,
      sourceContext,
      requestedAction,
      timestamp,
    });

    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}