import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import BackButton from "@/components/BackButton";
import { ArrowLeft, Pencil, Mic, Camera, Paperclip, MoreHorizontal, Sparkles, CheckCircle, Tag, X, Image as ImageIcon, Check, Plus, HelpCircle, Loader2 } from "lucide-react";
import { MosaicImg } from "@/components/brand/BrandLogos";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import DictateButton from "@/components/DictateButton";
import { isAudioFile, isDocumentFile, transcribeAudioUrl, extractFileText, getAudioDurationSeconds } from "@/lib/mediaFileUtils";
import ReviewStep from "@/components/capture/ReviewStep";
import CalendarConfirm from "@/components/capture/CalendarConfirm";
import { useEntitlements } from "@/hooks/useEntitlements";
import UpgradeSheet from "@/components/UpgradeSheet";
import { useOptimisticMutation, tempEntry } from "@/hooks/useOptimisticMutation";

const compressImage = (file, maxWidth = 1280, quality = 0.7) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let { width, height } = img;
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => resolve(new File([blob], file.name, { type: "image/jpeg" })),
          "image/jpeg",
          quality
        );
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
};

const fileToDataURL = (file) =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.readAsDataURL(file);
  });

const playConfirmSound = () => {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 660;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
    osc.start();
    osc.stop(ctx.currentTime + 0.26);
  } catch (e) {}
};

const brainConfig = {
  THINK: { color: "text-[#8A939F]", bg: "bg-[#8A939F]/20", label: "Think Brain" },
  DO: { color: "text-[#747343]", bg: "bg-[#747343]/20", label: "Do Brain" },
  REMEMBER: { color: "text-[#D7895A]", bg: "bg-[#D7895A]/20", label: "Remember Brain" },
  TRACK: { color: "text-[#E4B762]", bg: "bg-[#E4B762]/20", label: "Track Brain" }
};

const modeToCaptureSource = {
  type: "web_text",
  voice: "web_voice",
  photo: "photo_upload",
  file: "file_upload",
};

export default function Capture() {
  const navigate = useNavigate();
  const location = useLocation();
  const [text, setText] = useState("");
  const [mode, setMode] = useState("type");
  const [status, setStatus] = useState("idle"); // idle | processing | done
  const [result, setResult] = useState(null);
  const [categories, setCategories] = useState([]);
  const [photoUrl, setPhotoUrl] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileType, setFileType] = useState("");
  const [uploading, setUploading] = useState(false);
  const [fileProcessing, setFileProcessing] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedCalendarEvent, setSavedCalendarEvent] = useState(null);
  const [savedBrainDumpId, setSavedBrainDumpId] = useState(null);
  const [addedActions, setAddedActions] = useState(new Set());
  const [clarifyAnswer, setClarifyAnswer] = useState("");
  const [draftBrainDumpId, setDraftBrainDumpId] = useState(null);
  const draftSavedRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [pendingAuto, setPendingAuto] = useState(false);
  const autoListenDoneRef = useRef(false);
  const [aiName, setAiName] = useState("your AI assistant");
  const [upgrade, setUpgrade] = useState({ open: false, feature: null });
  const { canUse, trackUsage } = useEntitlements();
  const createBrainDump = useOptimisticMutation({
    queryKey: ["brainDumps", "home"],
    mutationFn: (data) => base44.entities.BrainDump.create(data),
    updateCache: (old, data) => [tempEntry(data), ...(old || [])],
    toastMsg: "Couldn't save thought. Please try again.",
  });
  const [captureSettings, setCaptureSettings] = useState({
    drive_photo_storage: false,
    default_mode: "type",
    skip_review: false,
    default_brain: "auto",
    auto_calendar: true,
    tag_count: 3,
    voice_language: "en-US",
    photo_quality: "compressed",
    draft_autosave: true,
  });
  const fileInputRef = useRef(null);
  const fileAttachRef = useRef(null);
  const textAreaRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const cats = await base44.entities.ThoughtCategory.list();
        setCategories((cats || []).map((c) => c.name).filter(Boolean));
      } catch (e) {
        setCategories([]);
      }
      try {
        const me = await base44.auth.me();
        const s = {
          drive_photo_storage: me.drive_photo_storage ?? false,
          default_mode: me.capture_default_mode || "type",
          auto_organize: me.capture_auto_organize ?? false,
          skip_review: me.capture_skip_review ?? false,
          default_brain: me.capture_default_brain || "auto",
          auto_calendar: me.capture_auto_calendar ?? true,
          tag_count: me.capture_tag_count ?? 3,
          default_category: me.capture_default_category || "",
          voice_language: me.capture_voice_language || "en-US",
          photo_quality: me.capture_photo_quality || "compressed",
          auto_archive_days: me.capture_auto_archive_days ?? 0,
          draft_autosave: me.capture_draft_autosave ?? true,
          reminder_enabled: me.reminder_enabled ?? false,
          quick_voice_enabled: me.capture_quick_voice_enabled ?? true,
          auto_listen: me.capture_auto_listen ?? false,
          haptic: me.capture_haptic ?? true,
          sound: me.capture_sound ?? false,
          quick_default: me.capture_quick_default || "voice",
        };
        setAiName(me.ai_name || "your AI assistant");
        setCaptureSettings(s);
        if (s.default_mode) setMode(s.default_mode);
        const navState = location.state;
        if (navState && navState.draftText != null) {
          setText(navState.draftText);
          if (navState.draftId) setDraftBrainDumpId(navState.draftId);
          if (navState.photoUrl) setPhotoUrl(navState.photoUrl);
        } else {
          const params = new URLSearchParams(window.location.search);
          const textParam = params.get("text");
          if (textParam != null) setText(textParam);
          if (params.get("auto") === "1" && textParam) setPendingAuto(true);
          else if (s.draft_autosave) {
            const draft = localStorage.getItem("capture_draft");
            if (draft) setText(draft);
          }
        }
        if (s.auto_listen && s.quick_voice_enabled && s.quick_default !== "text") {
          setMode("voice");
        }
        setReady(true);
      } catch (e) {
        setReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (captureSettings.draft_autosave) {
      localStorage.setItem("capture_draft", text);
    }
  }, [text, captureSettings.draft_autosave]);

  useEffect(() => {
    if (pendingAuto && ready && text) {
      setPendingAuto(false);
      handleOrganize(text);
    }
  }, [pendingAuto, ready, text]);

  useEffect(() => {
    if (captureSettings.auto_listen) {
      const t = setTimeout(() => {
        autoListenDoneRef.current = true;
      }, 800);
      return () => clearTimeout(t);
    }
  }, [captureSettings.auto_listen]);

  const handlePhotoPick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      let fileToUpload = file;
      if (captureSettings.photo_quality !== "full") {
        fileToUpload = await compressImage(file);
      }
      if (captureSettings.drive_photo_storage) {
        try {
          const dataUrl = await fileToDataURL(fileToUpload);
          const res = await base44.functions.invoke("savePhotoToDrive", {
            fileName: fileToUpload.name || "atara-capture.jpg",
            dataUrl,
          });
          const url = res?.photo_url || res?.data?.photo_url;
          if (url) {
            setPhotoUrl(url);
            return;
          }
        } catch (e) {
          // fall back to ATARA storage
        }
      }
      const up = await base44.integrations.Core.UploadFile({ file: fileToUpload });
      setPhotoUrl(up.file_url);
    } catch (err) {
      // ignore upload errors
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleFilePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const up = await base44.integrations.Core.UploadFile({ file });
      setFileUrl(up.file_url);
      setFileName(file.name);
      setFileType(file.type);
      setUploading(false);

      // Turn audio recordings and documents into text so the AI can organize them.
      if (isAudioFile(file.name, file.type)) {
        if (!canUse("voice_seconds")) {
          setUpgrade({ open: true, feature: "voice_seconds" });
        } else {
          setFileProcessing("Transcribing audio…");
          try {
            const duration = await getAudioDurationSeconds(file);
            const transcript = await transcribeAudioUrl(up.file_url);
            if (transcript) setText((t) => `${t ? t + " " : ""}${transcript}`);
            trackUsage("voice_seconds", duration);
          } catch (e) {}
        }
      } else if (isDocumentFile(file.name, file.type)) {
        setFileProcessing("Reading document…");
        try {
          const extracted = await extractFileText(up.file_url);
          if (extracted) setText((t) => `${t ? t + " " : ""}${extracted}`);
        } catch (e) {}
      }
    } catch (err) {
      // ignore upload errors
    } finally {
      setUploading(false);
      setFileProcessing("");
      if (fileAttachRef.current) fileAttachRef.current.value = "";
    }
  };

  const persistNeedsReview = async (organized, inputText) => {
    const payload = {
      title: organized.title,
      content: organized.content || inputText,
      brain_type: organized.brain_type,
      category: organized.category || "",
      tags: (organized.tags || []).join(", "),
      actions: (organized.actions || []).join("|||"),
      ai_summary: organized.summary,
      photo_url: photoUrl || "",
      capture_source: modeToCaptureSource[mode] || "web_text",
      processing_status: "needs_review",
      original_content: inputText || text,
      last_saved_at: new Date().toISOString(),
    };
    try {
      if (draftBrainDumpId) {
        await base44.entities.BrainDump.update(draftBrainDumpId, payload);
        return draftBrainDumpId;
      }
      const bd = await base44.entities.BrainDump.create(payload);
      if (bd?.id) setDraftBrainDumpId(bd.id);
      return bd?.id || null;
    } catch (e) {
      return null;
    }
  };

  const goBack = () => {
    if (window.history.state && window.history.state.idx > 0) navigate(-1);
    else navigate("/home");
  };

  const saveDraftAndBack = async () => {
    const hasContent = text.trim() || photoUrl || fileUrl;
    if (!hasContent) {
      goBack();
      return;
    }
    if (draftSavedRef.current) {
      goBack();
      return;
    }
    draftSavedRef.current = true;
    try {
      const payload = {
        title: text.slice(0, 50) || (photoUrl ? "Photo draft" : fileUrl ? "File draft" : "Untitled draft"),
        content: text,
        brain_type: "THINK",
        capture_source: modeToCaptureSource[mode] || "web_text",
        processing_status: "draft",
        original_content: text,
        photo_url: photoUrl || "",
        last_saved_at: new Date().toISOString(),
      };
      if (draftBrainDumpId) {
        await base44.entities.BrainDump.update(draftBrainDumpId, payload);
      } else {
        const bd = await base44.entities.BrainDump.create(payload);
        if (bd?.id) setDraftBrainDumpId(bd.id);
      }
      localStorage.removeItem("capture_draft");
    } catch (e) {}
    goBack();
  };

  const handleOrganize = async (overrideText) => {
    const inputText = typeof overrideText === "string" ? overrideText : text;
    if (!inputText.trim() && !photoUrl && !fileUrl) return;
    // Photo & file analysis is a metered AI feature. Audio files are metered under voice
    // (transcription above), so they don't also consume the photo_doc allowance.
    const audioAttached = fileUrl && isAudioFile(fileName, fileType);
    const mediaAnalysis = photoUrl || (fileUrl && !audioAttached);
    if (mediaAnalysis && !canUse("photo_doc")) {
      setUpgrade({ open: true, feature: "photo_doc" });
      return;
    }
    setStatus("processing");

    const tagCount = captureSettings.tag_count ?? 3;
    const defaultBrain = captureSettings.default_brain || "auto";
    const defaultCat = captureSettings.default_category || "";
    const brainInstruction =
      defaultBrain !== "auto"
        ? `must be "${defaultBrain}"`
        : `one of "THINK" (ideas/creative), "DO" (tasks/reminders), "REMEMBER" (memories/milestones), or "TRACK" (things you're monitoring over time — mood, habits, workouts, symptoms, sleep, water intake)`;

    let organized;
    try {
      const llmRes = await base44.integrations.Core.InvokeLLM({
        prompt: `You are an AI assistant for a "Second Brain" app. Analyze this thought and determine which brain it belongs to.
${photoUrl ? "The user attached a photo. Look at it carefully and treat what's in the photo as the thought." : ""}
${inputText.trim() ? `Additional notes from the user: "${inputText}"` : ""}

Respond with JSON containing:
- brain_type: ${brainInstruction}
- title: a short title (max 60 chars)
- content: ${photoUrl ? "a 1-3 sentence description of what's in the photo" : "the user's thought, lightly cleaned up but preserving their meaning"}
- summary: a one-sentence summary of what to do with it
- tags: an array of ${tagCount} short tag${tagCount === 1 ? "" : "s"}${tagCount === 0 ? " (empty array)" : ""}
- actions: an array of 1-2 suggested next actions
- category: ${defaultCat ? `use "${defaultCat}" as the category` : `pick the single best-fitting category name from the user's categories below (an empty string if none fit). User's categories: ${categories.length ? categories.join(", ") : "(none yet)"}`}
- is_calendar_event: true if this thought refers to something that happens on a specific date/time — appointments, first day of school, meetings, FLIGHTS, TRIPS, TRAVEL, deadlines, concerts, birthdays, etc. ANY time the user mentions a date or a scheduled occurrence, this is true, regardless of brain_type. A flight "for aug 6" is a calendar event (it departs on a date). Only false if there is genuinely no date/time element at all.
- is_task: true if this thought involves something the user needs to DO as preparation or action (book a flight, buy supplies, call someone, prepare, finish). A flight itself is an event; booking it is a task. Both flags can be true at once.
- needs_clarification: true ONLY if a date/time is genuinely ambiguous or missing AND you cannot confidently pick a date (e.g. the user mentioned a flight but gave no date at all, or a date like "next month" without enough detail to pin down a day). Set to false (the default) whenever a reasonable date can be inferred.
- clarification_question: a short, friendly question for the user, only when needs_clarification is true (e.g. "When is your Indiana flight?"). Empty string otherwise.
- scheduled_event: if is_calendar_event is true AND needs_clarification is false, propose the schedule using the date the user mentioned. TODAY IS ${new Date().toISOString().slice(0, 10)}. If the user mentions a date without a year, use the CURRENT year if that month/day is still upcoming, otherwise use NEXT year (e.g. today, "august 6" -> 2026-08-06 since August is still ahead, but "january 6" -> 2027-01-06 since January already passed). NEVER use a past year. Provide start and end as ISO 8601 strings in local time (e.g. "2026-08-06T09:00:00"). Use a 1-hour block if a time makes sense, all-day if no specific time is given. Set all_day to true only if no specific time is given. If is_calendar_event is false or needs_clarification is true, set to null.
- related_tasks: 1-3 short prep/follow-up task titles that naturally accompany this event or thought (e.g. "buy school supplies" for first day of school, "book flight" for a trip). Empty array if none apply.`,
        file_urls: photoUrl || fileUrl ? [photoUrl, fileUrl].filter(Boolean) : undefined,
        response_json_schema: {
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
                all_day: { type: "boolean" }
              }
            }
          },
          required: ["brain_type", "title", "content", "summary", "tags", "actions", "category", "is_calendar_event", "is_task", "needs_clarification", "clarification_question", "related_tasks", "scheduled_event"]
        }
      });
      organized = typeof llmRes === "string" ? JSON.parse(llmRes) : llmRes;
      if (mediaAnalysis) trackUsage("photo_doc");
    } catch (err) {
      organized = {
        brain_type: "THINK",
        title: text.slice(0, 50) || (photoUrl ? "Photo capture" : "Untitled"),
        content: text || (photoUrl ? "Photo captured." : ""),
        summary: "Captured your thought. AI classification will be available shortly.",
        tags: ["captured"],
        actions: ["Review later"],
        category: "",
        is_calendar_event: false,
        is_task: false,
        needs_clarification: false,
        clarification_question: "",
        related_tasks: [],
        scheduled_event: null
      };
    }

    setResult(organized);
    if (organized.needs_clarification && organized.clarification_question) {
      setStatus("clarify");
    } else if (captureSettings.skip_review) {
      await confirmAndSave(organized, inputText);
    } else {
      await persistNeedsReview(organized, inputText);
      setStatus("review");
    }
  };

  const confirmAndSave = async (finalResult, contentFallback, options = {}) => {
    const { askAfter = false } = options;
    const r = finalResult || result;
    if (!r) return;
    setSaving(true);
    let brainDump = null;
    try {
      const basePayload = {
        title: r.title,
        content: r.content || contentFallback || text,
        brain_type: r.brain_type,
        category: r.category || "",
        tags: (r.tags || []).join(", "),
        actions: (r.actions || []).join("|||"),
        ai_summary: r.summary,
        photo_url: photoUrl || "",
        capture_source: modeToCaptureSource[mode] || "web_text",
        original_content: contentFallback || text,
        last_saved_at: new Date().toISOString(),
      };
      if (draftBrainDumpId) {
        await base44.entities.BrainDump.update(draftBrainDumpId, { ...basePayload, processing_status: "confirmed" });
        brainDump = { id: draftBrainDumpId };
      } else {
        brainDump = await createBrainDump.mutateAsync({ ...basePayload, processing_status: "confirmed" });
      }
      if (brainDump?.id) setSavedBrainDumpId(brainDump.id);

      if (r.is_task && captureSettings.reminder_enabled && brainDump?.id) {
        try {
          const remindAt = r.scheduled_event?.start || new Date(Date.now() + 60 * 60 * 1000).toISOString();
          await base44.entities.Reminder.create({
            brain_dump_id: brainDump.id,
            title: r.title,
            remind_at: remindAt,
            status: "pending"
          });
        } catch (e) {}
      }

      if (fileUrl && brainDump?.id) {
        try {
          await base44.entities.Attachment.create({
            brain_dump_id: brainDump.id,
            name: fileName || "Attached file",
            kind: "file",
            file_url: fileUrl,
            source: "upload",
            content_type: fileType,
          });
        } catch (e) {}
      }
    } catch (e) {
      // save failure is non-fatal
    }

    let createdCalEvent = null;
    if (r.is_calendar_event && r.scheduled_event && captureSettings.auto_calendar !== false) {
      try {
        createdCalEvent = await base44.entities.CalendarEvent.create({
          title: r.title,
          description: r.summary,
          start_datetime: r.scheduled_event.start,
          end_datetime: r.scheduled_event.end,
          all_day: !!r.scheduled_event.all_day,
          brain_type: r.brain_type
        });
        setSavedCalendarEvent(createdCalEvent);
      } catch (e) {
        // calendar save failure is non-fatal
      }
    }
    setSaving(false);
    if (captureSettings.haptic && typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(15);
    if (captureSettings.sound) playConfirmSound();
    if (askAfter && brainDump?.id) {
      localStorage.removeItem("capture_draft");
      navigate(`/thought/${brainDump.id}?ask=1`);
      return;
    }
    if (r.is_calendar_event && createdCalEvent) {
      setStatus("calendar_confirm");
    } else {
      setStatus("done");
    }
  };

  const reset = () => {
    localStorage.removeItem("capture_draft");
    setText("");
    setPhotoUrl("");
    setFileUrl("");
    setFileName("");
    setFileType("");
    setResult(null);
    setSavedCalendarEvent(null);
    setSavedBrainDumpId(null);
    setAddedActions(new Set());
    setClarifyAnswer("");
    setDraftBrainDumpId(null);
    draftSavedRef.current = false;
    setStatus("idle");
  };

  const addActionReminder = async (action) => {
    if (addedActions.has(action) || !savedBrainDumpId) return;
    setAddedActions((prev) => new Set([...prev, action]));
    try {
      await base44.entities.Reminder.create({
        brain_dump_id: savedBrainDumpId,
        title: action,
        remind_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        status: "pending",
      });
    } catch (e) {}
  };

  const handleClarifySubmit = async () => {
    const q = result?.clarification_question || "";
    const combined = `${text}\n\n(In response to "${q}": ${clarifyAnswer.trim()})`.trim();
    setText(combined);
    setClarifyAnswer("");
    await handleOrganize(combined);
  };

  if (status === "processing") {
    return (
      <div className="fixed inset-0 bg-gradient-to-b from-[#fdf9ff] to-[#fbfaf7] flex flex-col items-center justify-center z-50 px-6 overflow-hidden">
        {/* sparkle decorations */}
        <Sparkles className="absolute top-12 left-10 w-3 h-3 text-[#7a6699]/20" fill="currentColor" />
        <Sparkles className="absolute top-20 right-12 w-2.5 h-2.5 text-[#7a6699]/15" fill="currentColor" />
        <Sparkles className="absolute bottom-40 left-8 w-2 h-2 text-[#7a6699]/20" fill="currentColor" />
        <Sparkles className="absolute bottom-32 right-10 w-3.5 h-3.5 text-[#7a6699]/15" fill="currentColor" />
        <Sparkles className="absolute top-1/3 left-6 w-2 h-2 text-[#7a6699]/10" fill="currentColor" />
        <Sparkles className="absolute top-2/3 right-6 w-2.5 h-2.5 text-[#7a6699]/20" fill="currentColor" />

        {/* header icon */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center mb-6 relative z-10"
        >
          <MosaicImg className="w-10 h-10" />
        </motion.div>

        {/* text */}
        <motion.h2
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xl font-bold text-[#1e2532] text-center"
        >
          Organizing your thoughts...
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-sm text-[#7a6699]/70 text-center mt-2 max-w-xs"
        >
          Our AI is sorting everything into the right places.
        </motion.p>

        {/* mosaic assembling — the organizing visual */}
        <video
          src="https://media.base44.com/videos/public/6a3ff10ead88517a2b22c5c8/9fa7a8e7c_Video.MP4"
          autoPlay
          loop
          muted
          playsInline
          className="w-full max-w-xs h-64 object-contain my-2 rounded-2xl"
        />

        {/* progress bar */}
        <div className="w-full max-w-xs mt-4">
          <div className="h-1.5 bg-[#e0e0e0] rounded-full overflow-hidden">
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: ["0%", "30%", "50%", "45%", "65%"] }}
              transition={{ duration: 6, times: [0, 0.3, 0.6, 0.8, 1], repeat: Infinity }}
              className="h-full bg-[#7088b2] rounded-full"
            />
          </div>
          <p className="text-sm text-muted-foreground text-center mt-3">This usually takes about 10-20 seconds.</p>
        </div>
      </div>
    );
  }

  if (status === "review" && result) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex items-center justify-between px-5 h-14">
          <BackButton />
          <h2 className="font-semibold text-foreground">Quick Check</h2>
          <div className="w-6" />
        </div>
        <div className="flex-1 px-5">
          <ReviewStep
            result={result}
            categories={categories}
            saving={saving}
            onConfirm={() => confirmAndSave(result)}
            onSaveChanges={(r) => confirmAndSave(r)}
            onAsk={() => confirmAndSave(result, undefined, { askAfter: true })}
          />
        </div>
      </div>
    );
  }

  if (status === "clarify" && result) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex items-center justify-between px-5 h-14">
          <BackButton />
          <h2 className="font-semibold text-foreground">Quick Question</h2>
          <div className="w-6" />
        </div>
        <div className="flex-1 px-5">
          <div className="p-6 rounded-3xl bg-card border border-border/30 shadow-sm">
            <div className="flex justify-center mb-4">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                <HelpCircle className="w-7 h-7 text-primary" />
              </div>
            </div>
            <h3 className="text-lg font-bold text-foreground text-center mb-2">
              {result.clarification_question}
            </h3>
            <p className="text-sm text-muted-foreground text-center mb-5">
              Your assistant needs a little more detail to schedule this correctly.
            </p>
            <textarea
              value={clarifyAnswer}
              onChange={(e) => setClarifyAnswer(e.target.value)}
              placeholder="Add the missing detail..."
              className="w-full h-24 bg-muted/30 rounded-2xl p-4 text-foreground text-base placeholder:text-muted-foreground/50 resize-none outline-none"
              autoFocus
            />
            <button
              onClick={handleClarifySubmit}
              disabled={!clarifyAnswer.trim()}
              className="w-full h-14 rounded-full bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 disabled:opacity-40 shadow-lg shadow-primary/20 mt-4"
            >
              <Sparkles className="w-5 h-5" />
              Continue
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (status === "done" && result) {
    const cfg = brainConfig[result.brain_type] || brainConfig.THINK;
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex items-center justify-between px-5 h-14">
          <BackButton />
          <h2 className="font-semibold text-foreground">Organized</h2>
          <div className="w-6" />
        </div>

        <div className="flex-1 px-5">
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 rounded-3xl bg-card border border-border/30 shadow-sm">
              
              <div className="flex justify-center mb-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.1 }}
                  className={`w-16 h-16 rounded-full ${cfg.bg} flex items-center justify-center`}>
                  
                  <CheckCircle className={`w-8 h-8 ${cfg.color}`} />
                </motion.div>
              </div>
              <h3 className="text-xl font-bold text-foreground text-center mb-2">{result.title}</h3>
              <p className="text-sm text-muted-foreground text-center mb-5">{result.summary}</p>

              <div className="flex justify-center flex-wrap gap-2 mb-4">
                <span className={`px-4 py-2 rounded-full text-sm font-bold ${cfg.bg} ${cfg.color}`}>
                  {cfg.label}
                </span>
                {result.category && (
                  <span className="px-4 py-2 rounded-full text-sm font-bold bg-muted text-foreground">
                    {result.category}
                  </span>
                )}
              </div>

              {result.tags?.length > 0 &&
              <div className="flex flex-wrap justify-center gap-2 mb-5">
                  {result.tags.map((tag) =>
                <span key={tag} className="px-3 py-1.5 bg-muted/50 rounded-full text-sm font-medium text-muted-foreground">
                      #{tag}
                    </span>
                )}
                </div>
              }

              {(() => {
                const isCal = result.is_calendar_event;
                const actions = (result.actions || []).filter((a) => {
                  if (!isCal) return true;
                  return !/calendar|schedule/i.test(a);
                });
                if (!actions.length) return null;
                return (
                  <div className="space-y-2 pt-4 border-t border-border/30">
                    <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> Suggested Actions
                    </p>
                    {actions.map((action, i) => {
                      const added = addedActions.has(action);
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => addActionReminder(action)}
                          disabled={added}
                          className="w-full flex items-center gap-3 p-3 rounded-2xl bg-muted/30 hover:bg-muted/50 transition-colors text-left disabled:opacity-60"
                        >
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${added ? "bg-brand-green/20" : "bg-primary/10"}`}>
                            {added ? <Check className="w-4 h-4 text-brand-green" /> : <Plus className="w-4 h-4 text-primary" />}
                          </div>
                          <span className="text-sm text-foreground flex-1">{action}</span>
                          <span className="text-sm font-medium text-muted-foreground shrink-0">
                            {added ? "Added" : "Add"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              })()}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="px-5 pb-6 pt-4">
          <button
            onClick={reset}
            className="w-full h-14 rounded-full bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 shadow-lg shadow-primary/20">
            
            <Sparkles className="w-5 h-5" />
            Capture Another Thought
          </button>
        </div>
      </div>);

  }

  if (status === "calendar_confirm" && result) {
    return (
      <CalendarConfirm
        result={result}
        calendarEvent={savedCalendarEvent}
        brainDumpId={savedBrainDumpId}
        onDone={(updated) => {
          setResult(updated);
          setStatus("done");
        }}
      />
    );
  }

  const modes = [
    { id: "type", icon: Pencil, label: "Text", bg: "bg-[#D7895A]/20", color: "text-[#D7895A]" },
    { id: "voice", icon: Mic, label: "Voice", bg: "bg-[#8A939F]/20", color: "text-[#8A939F]" },
    { id: "photo", icon: Camera, label: "Photo", bg: "bg-[#747343]/20", color: "text-[#747343]" },
    { id: "file", icon: Paperclip, label: "File", bg: "bg-[#E4B762]/20", color: "text-[#E4B762]" },
  ];


  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex items-center justify-between px-5 h-14">
        <button onClick={saveDraftAndBack} aria-label="Back" type="button" className="w-10 h-10 -ml-2 flex items-center justify-center shrink-0">
          <ArrowLeft className="w-6 h-6 text-foreground" />
        </button>
        <h2 className="font-semibold text-foreground">Capture thoughts, Carry less</h2>
        <button>
          <MoreHorizontal className="w-6 h-6 text-foreground" />
        </button>
      </div>

      <div className="flex-1 px-5">
        <h1 className="text-2xl font-bold text-foreground mb-1">What's on your mind?</h1>
        <p className="text-sm text-muted-foreground mb-5">Just get your thoughts out...{aiName} will handle the rest!</p>

        <div className="p-4 rounded-3xl bg-card border border-border/30 shadow-sm mb-5">
          <div className="grid grid-cols-4 gap-2">
            {modes.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setMode(m.id);
                  if (m.id === "photo") fileInputRef.current?.click();
                  if (m.id === "file") fileAttachRef.current?.click();
                  if (m.id === "type") setTimeout(() => textAreaRef.current?.focus(), 0);
                }}
                className="flex flex-col items-center gap-2"
              >
                <div className={`w-14 h-14 rounded-full ${m.bg} flex items-center justify-center ${mode === m.id ? "ring-2 ring-primary ring-offset-2 ring-offset-card" : ""}`}>
                  <m.icon className={`w-6 h-6 ${m.color}`} />
                </div>
                <span className={`text-sm font-medium ${mode === m.id ? "text-foreground" : "text-muted-foreground"}`}>{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handlePhotoPick} className="hidden" />
        <input ref={fileAttachRef} type="file" onChange={handleFilePick} className="hidden" />

        {mode === "photo" ? (
          <div>
            {photoUrl ? (
              <div className="relative rounded-3xl overflow-hidden border border-border/30">
                <img src={photoUrl} alt="capture" className="w-full max-h-64 object-cover" />
                <button
                  onClick={() => setPhotoUrl("")}
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/50 text-white flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-48 rounded-3xl border-2 border-dashed border-border/50 flex flex-col items-center justify-center gap-3 text-muted-foreground hover:bg-muted/30 transition-colors"
              >
                {uploading ? (
                  <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
                ) : (
                  <>
                    <div className="w-14 h-14 rounded-2xl bg-[#747343]/20 flex items-center justify-center">
                      <ImageIcon className="w-7 h-7 text-[#747343]" />
                    </div>
                    <p className="text-sm font-medium">Tap to add a photo</p>
                    <p className="text-sm text-muted-foreground/70">Your assistant will describe & organize it</p>
                  </>
                )}
              </button>
            )}
            <div className="relative mt-4">
              <textarea
                ref={textAreaRef}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Add a note about this photo (optional)..."
                className="w-full h-20 bg-transparent text-foreground text-base placeholder:text-muted-foreground/50 resize-none outline-none leading-relaxed pr-10"
              />
              <DictateButton value={text} onChange={setText} lang={captureSettings.voice_language} className="absolute bottom-0 right-0 w-8 h-8 bg-card border border-border/40 shadow-sm" />
            </div>
          </div>
        ) : mode === "file" ? (
          <div>
            {fileUrl ? (
              <div className="flex items-center gap-3 p-4 rounded-3xl bg-card border border-border/30">
                <div className="w-12 h-12 rounded-2xl bg-[#E4B762]/20 flex items-center justify-center shrink-0">
                  <Paperclip className="w-6 h-6 text-[#E4B762]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{fileName || "Attached file"}</p>
                  <p className="text-sm text-muted-foreground truncate">{fileType || "file"}</p>
                </div>
                <button
                  onClick={() => { setFileUrl(""); setFileName(""); setFileType(""); }}
                  className="w-9 h-9 rounded-full bg-muted flex items-center justify-center shrink-0"
                >
                  <X className="w-4 h-4 text-foreground" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => fileAttachRef.current?.click()}
                className="w-full h-48 rounded-3xl border-2 border-dashed border-border/50 flex flex-col items-center justify-center gap-3 text-muted-foreground hover:bg-muted/30 transition-colors"
              >
                {uploading ? (
                  <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
                ) : (
                  <>
                    <div className="w-14 h-14 rounded-2xl bg-[#E4B762]/20 flex items-center justify-center">
                      <Paperclip className="w-7 h-7 text-[#E4B762]" />
                    </div>
                    <p className="text-sm font-medium">Tap to attach a file</p>
                    <p className="text-sm text-muted-foreground/70">PDF, doc, image, or anything — your assistant will read it</p>
                  </>
                )}
              </button>
            )}
            {fileProcessing && (
              <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                {fileProcessing}
              </div>
            )}
            <div className="relative mt-4">
              <textarea
                ref={textAreaRef}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Add a note about this file (optional)..."
                className="w-full h-20 bg-transparent text-foreground text-base placeholder:text-muted-foreground/50 resize-none outline-none leading-relaxed pr-10"
              />
              <DictateButton value={text} onChange={setText} lang={captureSettings.voice_language} className="absolute bottom-0 right-0 w-8 h-8 bg-card border border-border/40 shadow-sm" />
            </div>
          </div>
        ) : (
          <div className="relative">
            <textarea
              ref={textAreaRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Whatever's taking up space in your brain right now... an idea, a reminder, a funny thing your kid said, a project you want to start..."
              className="w-full h-48 bg-transparent text-foreground text-lg placeholder:text-muted-foreground/50 resize-none outline-none leading-relaxed pr-10"
              autoFocus
            />
            <DictateButton value={text} onChange={setText} lang={captureSettings.voice_language} autoStart={captureSettings.auto_listen && captureSettings.quick_voice_enabled && mode === "voice" && !autoListenDoneRef.current} className="absolute bottom-1 right-0 w-9 h-9 bg-card border border-border/40 shadow-sm" />
          </div>
        )}
        </div>

        <div className="px-5 pb-6">
        <button
          onClick={handleOrganize}
          disabled={!text.trim() && !photoUrl && !fileUrl}
          className="w-full h-14 rounded-full bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 disabled:opacity-40 shadow-lg shadow-primary/20"
        >
          <Sparkles className="w-5 h-5" />
          Organize My Thoughts
        </button>
        </div>
        <UpgradeSheet
          open={upgrade.open}
          onClose={() => setUpgrade({ open: false, feature: null })}
          feature={upgrade.feature}
        />
        </div>);

}