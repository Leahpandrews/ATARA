import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, Loader2, HelpCircle } from "lucide-react";
import { MosaicImg } from "@/components/brand/BrandLogos";
import { base44 } from "@/api/base44Client";

export default function WhatWasIDoing({ open, onClose }) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleRecall = async () => {
    setLoading(true);
    setResult(null);
    try {
      const [crumbs, dumps] = await Promise.all([
        base44.entities.Breadcrumb.list("-created_date", 15),
        base44.entities.BrainDump.list("-created_date", 10),
      ]);

      const crumbList = (crumbs || [])
        .map((c) => {
          const time = c.created_date ? new Date(c.created_date).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "";
          return `[${time}] ${c.content}`;
        })
        .join("\n");

      const dumpList = (dumps || [])
        .map((d) => {
          const time = d.created_date ? new Date(d.created_date).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "";
          return `[${time}] ${d.title || "(untitled)"} — ${d.content || ""}`;
        })
        .join("\n");

      const userQuery = query.trim() || "(no specific context given — they just can't remember)";

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a warm, helpful memory aid assistant inside a "Second Brain" app. The user just opened the app and can't remember something they were going to do or capture.

Their query: "${userQuery}"

Here are their recent breadcrumbs (lightweight things they logged throughout the day, most recent first):
${crumbList || "(no breadcrumbs yet today)"}

Here are their recently captured thoughts (most recent first):
${dumpList || "(no thoughts captured yet today)"}

Your job: help them retrace their steps and figure out what they might have been trying to remember. Look at the breadcrumbs and thoughts for clues — patterns, unfinished ideas, tasks that were started but not completed, things they searched for.

Respond in a friendly, conversational tone. Do NOT use markdown headers or bullet points with dashes. Just write naturally in 2-4 short paragraphs.

Structure your response like:
1. Acknowledge what they're looking for
2. Surface the most likely candidates from their breadcrumbs/thoughts (reference them specifically — "you logged X at 2pm")
3. Ask if any of these ring a bell, or if they can give you more context

If there's genuinely nothing to go on, say so honestly and suggest they start dropping breadcrumbs throughout their day so you can help next time.`,
      });

      setResult(typeof response === "string" ? response : JSON.stringify(response));
    } catch (err) {
      setResult("I couldn't reach my memory banks right now. Try again in a moment?");
    }
    setLoading(false);
  };

  const handleClose = () => {
    setQuery("");
    setResult(null);
    setLoading(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 h-14 shrink-0">
            <div className="flex items-center gap-2">
              <MosaicImg className="w-6 h-6" />
              <h2 className="font-semibold text-foreground">What was I doing?</h2>
            </div>
            <button onClick={handleClose} className="w-9 h-9 rounded-full bg-muted/50 flex items-center justify-center">
              <X className="w-5 h-5 text-foreground" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-5">
            {!result && !loading && (
              <div className="pt-4">
                <div className="p-5 rounded-3xl bg-primary/5 border border-primary/20 mb-4">
                  <HelpCircle className="w-6 h-6 text-primary mb-2" />
                  <p className="text-sm text-foreground font-medium mb-1">Tell me what you remember</p>
                  <p className="text-xs text-muted-foreground">
                    Even a vague hint helps. I'll look at your recent breadcrumbs and captured thoughts to help you retrace your steps.
                  </p>
                </div>
                <textarea
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. I was going to add something to my to-do list but I can't remember what..."
                  className="w-full h-28 bg-card border border-border/40 rounded-2xl p-4 text-base text-foreground placeholder:text-muted-foreground/50 resize-none outline-none focus:ring-1 focus:ring-primary"
                  autoFocus
                />
                <button
                  onClick={handleRecall}
                  className="w-full h-14 rounded-full bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 mt-4 shadow-lg shadow-primary/20"
                >
                  <Sparkles className="w-5 h-5" />
                  Help me remember
                </button>
                <p className="text-xs text-muted-foreground/60 text-center mt-3">
                  You can also just tap this without typing anything — I'll look at everything from today.
                </p>
              </div>
            )}

            {loading && (
              <div className="pt-20 flex flex-col items-center">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4"
                >
                  <MosaicImg className="w-10 h-10" />
                </motion.div>
                <p className="text-sm font-medium text-foreground">Retracing your steps...</p>
                <p className="text-xs text-muted-foreground mt-1">Looking through your recent breadcrumbs and thoughts.</p>
              </div>
            )}

            {result && !loading && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="pt-4 pb-8"
              >
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5 text-primary" />
                  </div>
                  <div className="p-4 rounded-2xl rounded-tl-sm bg-card border border-border/30">
                    <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{result}</p>
                  </div>
                </div>
                <button
                  onClick={handleRecall}
                  className="w-full h-12 rounded-full border border-border/40 text-foreground font-medium flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  Try again
                </button>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}