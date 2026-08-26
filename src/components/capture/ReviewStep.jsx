import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, CheckCircle, Sparkles, Tag, ArrowRight, Calendar } from "lucide-react";
import DictateButton from "@/components/DictateButton";

const fmtEventDate = (iso) => {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (isNaN(d)) return "";
    const hasTime = !/T00:00:00/.test(iso);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: d.getFullYear() === new Date().getFullYear() ? undefined : "numeric" }) +
      (hasTime ? " · " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "");
  } catch { return ""; }
};

const brainConfig = {
  THINK: { color: "text-[#8A939F]", bg: "bg-[#8A939F]/20", label: "Think Brain" },
  DO: { color: "text-[#747343]", bg: "bg-[#747343]/20", label: "Do Brain" },
  REMEMBER: { color: "text-[#D7895A]", bg: "bg-[#D7895A]/20", label: "Remember Brain" },
  TRACK: { color: "text-[#E4B762]", bg: "bg-[#E4B762]/20", label: "Track Brain" },
};
const BRAINS = ["THINK", "DO", "REMEMBER", "TRACK"];

export default function ReviewStep({ result, categories = [], saving, onConfirm, onSaveChanges, onAsk }) {
  const [editing, setEditing] = useState(false);
  const [brain, setBrain] = useState(result.brain_type);
  const [category, setCategory] = useState(result.category || "");
  const [voiceText, setVoiceText] = useState("");

  // Interpret dictated answers
  useEffect(() => {
    if (editing) return;
    const t = voiceText.trim().toLowerCase();
    if (t.length < 2) return;
    const confirmWords = ["yes", "yep", "yeah", "yup", "correct", "looks good", "looks right", "that's right", "perfect", "keep it", "good"];
    const changeWords = ["no", "change", "different", "wrong", "move", "switch", "not right", "actually"];
    if (confirmWords.some((w) => t.includes(w))) onConfirm();
    else if (changeWords.some((w) => t.includes(w))) setEditing(true);
  }, [voiceText, editing, onConfirm]);

  const cfg = brainConfig[result.brain_type] || brainConfig.THINK;

  const save = () => {
    onSaveChanges({ ...result, brain_type: brain, category });
  };

  return (
    <div>
      <AnimatePresence mode="wait">
        {!editing ? (
          <motion.div
            key="confirm"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <p className="text-sm text-muted-foreground mb-1">I've filed this under</p>
            <div className="p-5 rounded-3xl bg-card border border-border/30 shadow-sm mb-4">
              <div className="flex items-center gap-3 mb-3">
                <span className={`px-3 py-1.5 rounded-full text-sm font-bold ${cfg.bg} ${cfg.color}`}>
                  {cfg.label}
                </span>
                {result.category && (
                  <span className="px-3 py-1.5 rounded-full text-sm font-bold bg-muted text-foreground">
                    {result.category}
                  </span>
                )}
              </div>
              <h3 className="text-lg font-bold text-foreground leading-snug">{result.title}</h3>

              {result.is_calendar_event && result.scheduled_event && (
                <div className="mt-3 pt-3 border-t border-border/30 flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-primary">Adding to your calendar</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {fmtEventDate(result.scheduled_event.start)}
                      {result.scheduled_event.all_day ? " · All day" : ""}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <p className="text-base font-semibold text-foreground mb-4">Does that look right?</p>

            <div className="space-y-3">
              <button
                onClick={onConfirm}
                disabled={saving}
                className="w-full h-14 rounded-full bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 disabled:opacity-50"
              >
                {saving ? (
                  <div className="w-5 h-5 border-4 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin" />
                ) : (
                  <>
                    <Check className="w-5 h-5" />
                    Yep, looks good
                  </>
                )}
              </button>
              <button
                onClick={() => setEditing(true)}
                disabled={saving}
                className="w-full h-14 rounded-full bg-card border border-border/40 text-foreground font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Tag className="w-5 h-5" />
                Change it
              </button>
            </div>

            <button
              onClick={onAsk}
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 py-2 mt-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              Ask about this
            </button>

            <div className="mt-6 flex items-center gap-2 px-4 py-3 rounded-2xl bg-muted/30">
              <input
                value={voiceText}
                onChange={(e) => setVoiceText(e.target.value)}
                placeholder="…or just say it"
                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none"
              />
              <DictateButton value={voiceText} onChange={setVoiceText} className="w-8 h-8 bg-card border border-border/40 shadow-sm" />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="edit"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <p className="text-sm text-muted-foreground mb-2">Pick the right brain</p>
            <div className="grid grid-cols-2 gap-3 mb-5">
              {BRAINS.map((b) => {
                const c = brainConfig[b];
                const selected = brain === b;
                return (
                  <button
                    key={b}
                    onClick={() => setBrain(b)}
                    className={`p-4 rounded-3xl border text-left transition-all ${
                      selected ? `${c.bg} border-transparent shadow-sm` : "bg-card border-border/30"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-sm font-bold ${selected ? c.color : "text-foreground"}`}>{c.label}</span>
                      {selected && <CheckCircle className={`w-5 h-5 ${c.color}`} />}
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="text-sm text-muted-foreground mb-2">Category</p>
            <div className="flex flex-wrap gap-2 mb-6">
              {categories.length === 0 && (
                <span className="text-xs text-muted-foreground/60">No categories yet — it'll be uncategorized.</span>
              )}
              {categories.map((cat) => {
                const selected = category === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setCategory(selected ? "" : cat)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      selected ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <button
              onClick={save}
              disabled={saving}
              className="w-full h-14 rounded-full bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 disabled:opacity-50"
            >
              {saving ? (
                <div className="w-5 h-5 border-4 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin" />
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Save it
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}