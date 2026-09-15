import { useState, useRef, useEffect } from "react";
import {
  Send, Loader2, Plus, Bell, FileText, Search, X, Check,
  MessageCircle, ChevronDown,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { suggestionsFor } from "@/lib/askSuggestions";
import ReadAloudButton from "@/components/ReadAloudButton";
import { useEntitlements } from "@/hooks/useEntitlements";
import UpgradeSheet from "@/components/UpgradeSheet";

const ACTIONS = [
  { key: "addToThought", label: "Add to Thought", icon: Check, doneLabel: "Added", doneFlag: "addedToThought" },
  { key: "createDo", label: "Create a Do", icon: Plus, doneLabel: "Created", doneFlag: "createdDo" },
  { key: "addReminder", label: "Add reminder", icon: Bell, doneLabel: "Added", doneFlag: "addedReminder" },
  { key: "saveNew", label: "Save as new Thought", icon: FileText, doneLabel: "Saved", doneFlag: "savedNew" },
  { key: "findRelated", label: "Find related", icon: Search, doneLabel: "Shown", doneFlag: "foundRelated" },
  { key: "dismiss", label: "Dismiss", icon: X },
];

function parseQa(thought) {
  try {
    return JSON.parse(thought?.ai_qa || "[]");
  } catch {
    return [];
  }
}

export default function AskAtara({ thought, autoOpen, onUpdate }) {
  const [qa, setQa] = useState(() => parseQa(thought));
  const [input, setInput] = useState("");
  const [asking, setAsking] = useState(false);
  const [related, setRelated] = useState({});
  const [open, setOpen] = useState(!!autoOpen);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const bottomRef = useRef(null);
  const { canUse, trackUsage } = useEntitlements();

  const suggestions = suggestionsFor(thought);

  useEffect(() => {
    setOpen(!!autoOpen);
  }, [autoOpen]);

  const persist = async (next) => {
    setQa(next);
    try {
      const updated = await base44.entities.BrainDump.update(thought.id, {
        ai_qa: JSON.stringify(next),
      });
      onUpdate?.(updated);
    } catch (e) {}
  };

  const handleAsk = async (question) => {
    const q = (question ?? input).trim();
    if (!q || asking) return;
    if (!canUse("ask_atara")) {
      setUpgradeOpen(true);
      return;
    }
    setInput("");
    setAsking(true);
    try {
      const actionsText = (thought.actions || "")
        .split("|||")
        .map((a) => a.trim())
        .filter(Boolean)
        .join("; ");
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `You are ATARA, a thoughtful assistant helping the user reflect on a thought they captured in their second-brain app.

Thought title: ${thought.title || "(untitled)"}
Place: ${thought.brain_type || "—"}
Category: ${thought.category || "—"}
Tags: ${thought.tags || "—"}
Suggested actions: ${actionsText || "—"}
Content:
${thought.content || (thought.photo_url ? "(photo capture — no text)" : "(empty)")}

The user asks: "${q}"

Answer concisely and helpfully (2-4 sentences). If they ask for steps or a plan, use a short bulleted list. Only use information supported by the thought; don't invent facts.`,
      });
      const answer =
        typeof res === "string"
          ? res
          : res?.answer || res?.text || JSON.stringify(res);
      const entry = {
        q,
        a: answer,
        created_date: new Date().toISOString(),
        flags: {},
      };
      await persist([...qa, entry]);
      trackUsage("ask_atara");
      setTimeout(
        () => bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }),
        60
      );
    } catch (e) {}
    setAsking(false);
  };

  const patchEntry = (i, patch) => {
    const next = qa.map((e, idx) =>
      idx === i ? { ...e, flags: { ...(e.flags || {}), ...patch } } : e
    );
    persist(next);
  };

  const handleAction = async (i, key) => {
    const entry = qa[i];
    if (!entry) return;
    if (key === "dismiss") {
      patchEntry(i, { dismissed: true });
      return;
    }
    if (key === "addToThought") {
      try {
        const newContent = `${thought.content || ""}\n\n— Added from ATARA: ${entry.a}`.trim();
        const updated = await base44.entities.BrainDump.update(thought.id, {
          content: newContent,
        });
        onUpdate?.(updated);
      } catch (e) {}
      patchEntry(i, { addedToThought: true });
      return;
    }
    if (key === "createDo") {
      try {
        await base44.entities.BrainDump.create({
          brain_type: "DO",
          title: entry.q.slice(0, 80),
          content: entry.a,
          ai_summary: "Created from a question on another thought.",
        });
      } catch (e) {}
      patchEntry(i, { createdDo: true });
      return;
    }
    if (key === "addReminder") {
      try {
        await base44.entities.Reminder.create({
          brain_dump_id: thought.id,
          title: entry.q.slice(0, 80),
          remind_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          status: "pending",
        });
      } catch (e) {}
      patchEntry(i, { addedReminder: true });
      return;
    }
    if (key === "saveNew") {
      try {
        await base44.entities.BrainDump.create({
          brain_type: "THINK",
          title: entry.q.slice(0, 80),
          content: entry.a,
        });
      } catch (e) {}
      patchEntry(i, { savedNew: true });
      return;
    }
    if (key === "findRelated") {
      try {
        const all = await base44.entities.BrainDump.list("-updated_date", 200);
        const words = (entry.a + " " + entry.q)
          .toLowerCase()
          .split(/\W+/)
          .filter((w) => w.length > 4);
        const myTags = (thought.tags || "")
          .split(",")
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean);
        const matches = all
          .filter((t) => t.id !== thought.id)
          .map((t) => {
            let score = 0;
            const tc = (
              (t.title || "") + " " + (t.content || "") + " " + (t.tags || "")
            ).toLowerCase();
            myTags.forEach((tag) => {
              if ((t.tags || "").toLowerCase().includes(tag)) score += 2;
            });
            words.forEach((w) => {
              if (tc.includes(w)) score += 1;
            });
            return { t, score };
          })
          .filter((m) => m.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, 4)
          .map((m) => m.t);
        setRelated((r) => ({ ...r, [i]: matches }));
      } catch (e) {}
      patchEntry(i, { foundRelated: true });
      return;
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between py-2 text-sm font-semibold text-foreground"
      >
        <span className="flex items-center gap-2">
          <MessageCircle className="w-4 h-4 text-primary" />
          Ask ATARA
        </span>
        <ChevronDown
          className={`w-4 h-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="space-y-3">
          {qa.length === 0 && !asking && (
            <p className="text-xs text-muted-foreground">
              Ask a question about this thought — answers are saved here and kept
              separate from your original capture.
            </p>
          )}

          {qa.map((entry, i) => {
            const flags = entry.flags || {};
            return (
              <div key={i} className="space-y-2">
                <div className="flex justify-end">
                  <div className="max-w-[85%] px-3.5 py-2 rounded-2xl rounded-br-md bg-primary text-primary-foreground text-sm">
                    {entry.q}
                  </div>
                </div>
                <div className="flex justify-start">
                  <div className="max-w-[85%] px-3.5 py-2 rounded-2xl rounded-bl-md bg-card border border-border/30 text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                    {entry.a}
                  </div>
                </div>

                {related[i]?.length > 0 && (
                  <div className="pl-2 space-y-1.5">
                    {related[i].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() =>
                          (window.location.href = `/thought/${t.id}`)
                        }
                        className="block w-full text-left text-xs text-primary truncate"
                      >
                        · {t.title || "Untitled"}
                      </button>
                    ))}
                  </div>
                )}

                {!flags.dismissed && (
                  <div className="flex flex-wrap items-center gap-1.5 pl-1">
                    <ReadAloudButton
                      text={entry.a}
                      className="px-2.5 py-1.5 rounded-full text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20"
                      label="Read aloud"
                    />
                    {ACTIONS.map((act) => {
                      const doneFlag = act.doneFlag && flags[act.doneFlag];
                      if (act.key === "dismiss") {
                        return (
                          <button
                            key={act.key}
                            type="button"
                            onClick={() => handleAction(i, act.key)}
                            className="px-2.5 py-1.5 rounded-full text-xs font-medium bg-muted/40 text-muted-foreground hover:bg-muted transition-colors flex items-center gap-1"
                          >
                            <act.icon className="w-3 h-3" /> {act.label}
                          </button>
                        );
                      }
                      return (
                        <button
                          key={act.key}
                          type="button"
                          disabled={!!doneFlag}
                          onClick={() => handleAction(i, act.key)}
                          className={`px-2.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1 transition-colors ${
                            doneFlag
                              ? "bg-brand-green/15 text-brand-green"
                              : "bg-primary/10 text-primary hover:bg-primary/20"
                          }`}
                        >
                          <act.icon className="w-3 h-3" />
                          {doneFlag ? act.doneLabel : act.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {asking && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              ATARA is thinking…
            </div>
          )}

          <div className="flex flex-wrap gap-1.5 pt-1">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleAsk(s)}
                disabled={asking}
                className="px-3 py-1.5 rounded-full text-xs font-medium bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors disabled:opacity-50"
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 rounded-2xl bg-card border border-border/30 px-3 py-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAsk();
              }}
              placeholder="Ask ATARA about this thought…"
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none"
            />
            <button
              type="button"
              onClick={() => handleAsk()}
              disabled={asking || !input.trim()}
              className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-40"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <div ref={bottomRef} />
        </div>
      )}
      <UpgradeSheet open={upgradeOpen} onClose={() => setUpgradeOpen(false)} feature="ask_atara" />
    </div>
  );
}