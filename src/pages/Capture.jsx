import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Type, Mic, Camera, MoreHorizontal, Sparkles, Brain, CheckCircle, Tag, X, Image as ImageIcon } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import DictateButton from "@/components/DictateButton";
import ReviewStep from "@/components/capture/ReviewStep";

const brainConfig = {
  THINK: { color: "text-blue-600", bg: "bg-blue-100", label: "Think Brain" },
  DO: { color: "text-green-600", bg: "bg-green-100", label: "Do Brain" },
  REMEMBER: { color: "text-pink-600", bg: "bg-pink-100", label: "Remember Brain" },
  CONNECT: { color: "text-purple-600", bg: "bg-purple-100", label: "Connect Brain" }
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
  const fileInputRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const cats = await base44.entities.ThoughtCategory.list();
        setCategories((cats || []).map((c) => c.name).filter(Boolean));
      } catch (e) {
        setCategories([]);
      }
    })();
  }, []);

  const handlePhotoPick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const up = await base44.integrations.Core.UploadFile({ file });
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

    let organized;
    try {
      const llmRes = await base44.integrations.Core.InvokeLLM({
        prompt: `You are an AI assistant for a "Second Brain" app. Analyze this thought and determine which brain it belongs to.
${photoUrl ? "The user attached a photo. Look at it carefully and treat what's in the photo as the thought." : ""}
${text.trim() ? `Additional notes from the user: "${text}"` : ""}

Respond with JSON containing:
- brain_type: one of "THINK" (ideas/creative), "DO" (tasks/reminders), "REMEMBER" (memories/milestones), or "CONNECT" (patterns/insights)
- title: a short title (max 60 chars)
- content: ${photoUrl ? "a 1-3 sentence description of what's in the photo" : "the user's thought, lightly cleaned up but preserving their meaning"}
- summary: a one-sentence summary of what to do with it
- tags: an array of 2-3 short tags
- actions: an array of 1-2 suggested next actions
- category: pick the single best-fitting category name from the user's categories below (an empty string if none fit). User's categories: ${categories.length ? categories.join(", ") : "(none yet)"}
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
    setStatus("review");
  };

  const confirmAndSave = async (finalResult) => {
    const r = finalResult || result;
    if (!r) return;
    setSaving(true);
    try {
      await base44.entities.BrainDump.create({
        title: r.title,
        content: r.content || text,
        brain_type: r.brain_type,
        category: r.category || "",
        tags: (r.tags || []).join(", "),
        actions: (r.actions || []).join("|||"),
        ai_summary: r.summary,
        photo_url: photoUrl || ""
      });
    } catch (e) {
      // save failure is non-fatal
    }

    if (r.brain_type === "DO" && r.scheduled_event) {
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
    setText("");
    setPhotoUrl("");
    setResult(null);
    setStatus("idle");
  };

  if (status === "processing") {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-purple-100 via-pink-50 to-orange-100 flex flex-col items-center justify-center z-50 px-6">
        <div className="w-24 h-24 relative mb-8">
          <div className="absolute inset-0 rounded-full border-4 border-primary/15" />
          <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <Brain className="absolute inset-0 m-auto w-10 h-10 text-primary animate-pulse" />
        </div>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xl font-bold text-foreground">
          
          Organizing your thoughts...
        </motion.p>
        <p className="text-sm text-muted-foreground mt-2 text-center">
          Categorizing, tagging, and finding connections
        </p>
        <div className="flex gap-2 mt-6">
          {["THINK", "DO", "REMEMBER", "CONNECT"].map((b, i) =>
          <motion.span
            key={b}
            initial={{ opacity: 0.3, scale: 0.9 }}
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.9, 1.05, 0.9] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold ${brainConfig[b].bg} ${brainConfig[b].color}`}>
            
              {b}
            </motion.span>
          )}
        </div>
      </div>);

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
              <DictateButton value={text} onChange={setText} className="absolute bottom-0 right-0 w-8 h-8 bg-card border border-border/40 shadow-sm" />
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
            <DictateButton value={text} onChange={setText} className="absolute bottom-1 right-0 w-9 h-9 bg-card border border-border/40 shadow-sm" />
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