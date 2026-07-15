import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Type, Mic, Camera, MoreHorizontal, Sparkles, CheckCircle, Tag, X, Image as ImageIcon } from "lucide-react";
import { MosaicImg } from "@/components/brand/BrandLogos";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import DictateButton from "@/components/DictateButton";
import ReviewStep from "@/components/capture/ReviewStep";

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

const brainConfig = {
  THINK: { color: "text-[#8A939F]", bg: "bg-[#8A939F]/20", label: "Think Brain" },
  DO: { color: "text-[#747343]", bg: "bg-[#747343]/20", label: "Do Brain" },
  REMEMBER: { color: "text-[#D7895A]", bg: "bg-[#D7895A]/20", label: "Remember Brain" },
  CONNECT: { color: "text-[#E4B762]", bg: "bg-[#E4B762]/20", label: "Connect Brain" }
};

export default function Capture() {
  const [text, setText] = useState("");
  const [mode, setMode] = useState("type");
  const [status, setStatus] = useState("idle"); // idle | processing | done
  const [result, setResult] = useState(null);
  const [categories, setCategories] = useState([]);
  const [photoUrl, setPhotoUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [captureSettings, setCaptureSettings] = useState({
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
        };
        setCaptureSettings(s);
        if (s.default_mode) setMode(s.default_mode);
        if (s.draft_autosave) {
          const draft = localStorage.getItem("capture_draft");
          if (draft) setText(draft);
        }
      } catch (e) {}
    })();
  }, []);

  useEffect(() => {
    if (captureSettings.draft_autosave) {
      localStorage.setItem("capture_draft", text);
    }
  }, [text, captureSettings.draft_autosave]);

  const handlePhotoPick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      let fileToUpload = file;
      if (captureSettings.photo_quality !== "full") {
        fileToUpload = await compressImage(file);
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

  const handleOrganize = async () => {
    if (!text.trim() && !photoUrl) return;
    setStatus("processing");

    const tagCount = captureSettings.tag_count ?? 3;
    const defaultBrain = captureSettings.default_brain || "auto";
    const defaultCat = captureSettings.default_category || "";
    const brainInstruction =
      defaultBrain !== "auto"
        ? `must be "${defaultBrain}"`
        : `one of "THINK" (ideas/creative), "DO" (tasks/reminders), "REMEMBER" (memories/milestones), or "CONNECT" (patterns/insights)`;

    let organized;
    try {
      const llmRes = await base44.integrations.Core.InvokeLLM({
        prompt: `You are an AI assistant for a "Second Brain" app. Analyze this thought and determine which brain it belongs to.
${photoUrl ? "The user attached a photo. Look at it carefully and treat what's in the photo as the thought." : ""}
${text.trim() ? `Additional notes from the user: "${text}"` : ""}

Respond with JSON containing:
- brain_type: ${brainInstruction}
- title: a short title (max 60 chars)
- content: ${photoUrl ? "a 1-3 sentence description of what's in the photo" : "the user's thought, lightly cleaned up but preserving their meaning"}
- summary: a one-sentence summary of what to do with it
- tags: an array of ${tagCount} short tag${tagCount === 1 ? "" : "s"}${tagCount === 0 ? " (empty array)" : ""}
- actions: an array of 1-2 suggested next actions
- category: ${defaultCat ? `use "${defaultCat}" as the category` : `pick the single best-fitting category name from the user's categories below (an empty string if none fit). User's categories: ${categories.length ? categories.join(", ") : "(none yet)"}`}
- scheduled_event: if brain_type is "DO", propose a sensible schedule based on the thought (a near-future date and time, typically a 1-hour block, or all-day if no specific time makes sense). Provide start and end as ISO 8601 strings in local time (e.g. "2026-07-03T09:00:00"). Set all_day to true only if no specific time makes sense. If brain_type is not "DO", set this to null.`,
        file_urls: photoUrl ? [photoUrl] : undefined,
        response_json_schema: {
          type: "object",
          properties: {
            brain_type: { type: "string", enum: ["THINK", "DO", "REMEMBER", "CONNECT"] },
            title: { type: "string" },
            content: { type: "string" },
            summary: { type: "string" },
            tags: { type: "array", items: { type: "string" } },
            actions: { type: "array", items: { type: "string" } },
            category: { type: "string" },
            scheduled_event: {
              type: "object",
              properties: {
                start: { type: "string" },
                end: { type: "string" },
                all_day: { type: "boolean" }
              }
            }
          },
          required: ["brain_type", "title", "content", "summary", "tags", "actions", "category", "scheduled_event"]
        }
      });
      organized = typeof llmRes === "string" ? JSON.parse(llmRes) : llmRes;
    } catch (err) {
      organized = {
        brain_type: "THINK",
        title: text.slice(0, 50) || (photoUrl ? "Photo capture" : "Untitled"),
        content: text || (photoUrl ? "Photo captured." : ""),
        summary: "Captured your thought. AI classification will be available shortly.",
        tags: ["captured"],
        actions: ["Review later"],
        category: "",
        scheduled_event: null
      };
    }

    setResult(organized);
    if (captureSettings.skip_review) {
      await confirmAndSave(organized);
    } else {
      setStatus("review");
    }
  };

  const confirmAndSave = async (finalResult) => {
    const r = finalResult || result;
    if (!r) return;
    setSaving(true);
    try {
      const brainDump = await base44.entities.BrainDump.create({
        title: r.title,
        content: r.content || text,
        brain_type: r.brain_type,
        category: r.category || "",
        tags: (r.tags || []).join(", "),
        actions: (r.actions || []).join("|||"),
        ai_summary: r.summary,
        photo_url: photoUrl || ""
      });

      if (r.brain_type === "DO" && captureSettings.reminder_enabled && brainDump?.id) {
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
    } catch (e) {
      // save failure is non-fatal
    }

    if (r.brain_type === "DO" && r.scheduled_event && captureSettings.auto_calendar !== false) {
      try {
        await base44.entities.CalendarEvent.create({
          title: r.title,
          description: r.summary,
          start_datetime: r.scheduled_event.start,
          end_datetime: r.scheduled_event.end,
          all_day: !!r.scheduled_event.all_day,
          brain_type: "DO"
        });
      } catch (e) {
        // calendar save failure is non-fatal
      }
    }
    setSaving(false);
    setStatus("done");
  };

  const reset = () => {
    localStorage.removeItem("capture_draft");
    setText("");
    setPhotoUrl("");
    setResult(null);
    setStatus("idle");
  };

  if (status === "processing") {
    const pills = [
      { emoji: "💡", label: "Ideas", bg: "bg-[#fff9e6]", pos: "top-0 left-2" },
      { emoji: "🧳", label: "Travel", bg: "bg-[#e8f5f1]", pos: "top-4 right-0" },
      { emoji: "💼", label: "Work", bg: "bg-[#eaf3fb]", pos: "top-24 left-0" },
      { emoji: "🛒", label: "Shopping", bg: "bg-[#fbe9e9]", pos: "top-28 right-2" },
      { emoji: "🍲", label: "Recipes", bg: "bg-[#fdece3]", pos: "bottom-28 left-4" },
      { emoji: "✨", label: "& more", bg: "bg-[#edeff2]", pos: "bottom-24 right-4" },
    ];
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

        {/* scattered pills with dashed connector lines */}
        <div className="relative w-full max-w-xs h-64 my-2">
          {/* dashed lines to center */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 300 260" fill="none" preserveAspectRatio="none">
            <line x1="60" y1="20" x2="150" y2="130" stroke="#7a6699" strokeOpacity="0.15" strokeWidth="1" strokeDasharray="4 4" />
            <line x1="250" y1="35" x2="150" y2="130" stroke="#7a6699" strokeOpacity="0.15" strokeWidth="1" strokeDasharray="4 4" />
            <line x1="40" y1="100" x2="150" y2="130" stroke="#7a6699" strokeOpacity="0.15" strokeWidth="1" strokeDasharray="4 4" />
            <line x1="260" y1="110" x2="150" y2="130" stroke="#7a6699" strokeOpacity="0.15" strokeWidth="1" strokeDasharray="4 4" />
            <line x1="70" y1="200" x2="150" y2="130" stroke="#7a6699" strokeOpacity="0.15" strokeWidth="1" strokeDasharray="4 4" />
            <line x1="245" y1="195" x2="150" y2="130" stroke="#7a6699" strokeOpacity="0.15" strokeWidth="1" strokeDasharray="4 4" />
          </svg>

          {/* center dot */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#7a6699]/20" />

          {pills.map((p, i) => (
            <motion.div
              key={p.label}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{
                opacity: [0, 1, 0.7, 1],
                scale: [0.8, 1.05, 0.97, 1],
                y: [0, -3, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.25,
                ease: "easeInOut",
              }}
              className={`absolute ${p.pos} ${p.bg} px-3.5 py-2 rounded-2xl flex items-center gap-1.5 shadow-sm`}
            >
              {p.emoji && <span className="text-sm">{p.emoji}</span>}
              <span className="text-xs font-semibold text-[#1e2532]/80">{p.label}</span>
            </motion.div>
          ))}
        </div>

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
          <p className="text-xs text-[#7a6699]/50 text-center mt-3">This usually takes about 10-20 seconds.</p>
        </div>
      </div>
    );
  }

  if (status === "review" && result) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex items-center justify-between px-5 h-14">
          <Link to="/">
            <ArrowLeft className="w-6 h-6 text-foreground" />
          </Link>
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
          />
        </div>
      </div>
    );
  }

  if (status === "done" && result) {
    const cfg = brainConfig[result.brain_type] || brainConfig.THINK;
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex items-center justify-between px-5 h-14">
          <Link to="/">
            <ArrowLeft className="w-6 h-6 text-foreground" />
          </Link>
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
                <span key={tag} className="px-3 py-1.5 bg-muted/50 rounded-full text-xs font-medium text-muted-foreground">
                      #{tag}
                    </span>
                )}
                </div>
              }

              {result.actions?.length > 0 &&
              <div className="space-y-2 pt-4 border-t border-border/30">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Suggested Actions
                  </p>
                  {result.actions.map((action, i) =>
                <div key={i} className="flex items-center gap-3 p-3 rounded-2xl bg-muted/30">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Tag className="w-4 h-4 text-primary" />
                      </div>
                      <span className="text-sm text-foreground">{action}</span>
                    </div>
                )}
                </div>
              }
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

  const modes = [
  { id: "type", icon: Type, label: "Type" },
  { id: "voice", icon: Mic, label: "Voice" },
  { id: "photo", icon: Camera, label: "Photo" }];


  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex items-center justify-between px-5 h-14">
        <Link to="/">
          <ArrowLeft className="w-6 h-6 text-foreground" />
        </Link>
        <h2 className="font-semibold text-foreground">Unload Here</h2>
        <button>
          <MoreHorizontal className="w-6 h-6 text-foreground" />
        </button>
      </div>

      <div className="flex-1 px-5">
        <h1 className="text-2xl font-bold text-foreground mb-1">What's on your mind?</h1>
        <p className="text-sm text-muted-foreground mb-5">Just get your thoughts out...your AI assistant will handle the rest!</p>

        {mode === "photo" ? (
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhotoPick}
              className="hidden"
            />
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
                    <div className="w-14 h-14 rounded-2xl bg-muted/50 flex items-center justify-center">
                      <ImageIcon className="w-7 h-7" />
                    </div>
                    <p className="text-sm font-medium">Tap to add a photo</p>
                    <p className="text-xs text-muted-foreground/70">Your assistant will describe & organize it</p>
                  </>
                )}
              </button>
            )}
            <div className="relative mt-4">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Add a note about this photo (optional)..."
                className="w-full h-20 bg-transparent text-foreground text-base placeholder:text-muted-foreground/50 resize-none outline-none leading-relaxed pr-10"
              />
              <DictateButton value={text} onChange={setText} lang={captureSettings.voice_language} className="absolute bottom-0 right-0 w-8 h-8 bg-card border border-border/40 shadow-sm" />
            </div>
          </div>
        ) : (
          <div className="relative">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Whatever's taking up space in your brain right now... an idea, a reminder, a funny thing your kid said, a project you want to start..."
              className="w-full h-48 bg-transparent text-foreground text-lg placeholder:text-muted-foreground/50 resize-none outline-none leading-relaxed pr-10"
              autoFocus
            />
            <DictateButton value={text} onChange={setText} lang={captureSettings.voice_language} className="absolute bottom-1 right-0 w-9 h-9 bg-card border border-border/40 shadow-sm" />
          </div>
        )}
      </div>

      <div className="px-5 pb-6">
        <div className="flex items-center justify-around py-4 border-t border-border/30 mb-4">
          {modes.map((m) =>
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${mode === m.id ? "bg-primary/10" : "bg-muted/50"}`}>
            
              <m.icon className={`w-5 h-5 ${mode === m.id ? "text-primary" : "text-muted-foreground"}`} />
            </button>
          )}
        </div>
        <button
          onClick={handleOrganize}
          disabled={!text.trim() && !photoUrl}
          className="w-full h-14 rounded-full bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 disabled:opacity-40 shadow-lg shadow-primary/20">
          
          <Sparkles className="w-5 h-5" />
          Organize My Thoughts
        </button>
      </div>
    </div>);

}