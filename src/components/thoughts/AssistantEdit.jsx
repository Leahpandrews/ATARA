import { useState } from "react";
import { Sparkles, Send } from "lucide-react";
import { base44 } from "@/api/base44Client";
import VoiceRecorder from "./VoiceRecorder";

export default function AssistantEdit({ thought, categories, onApplied }) {
  const [instruction, setInstruction] = useState("");
  const [busy, setBusy] = useState(false);

  const apply = async () => {
    if (!instruction.trim()) return;
    setBusy(true);
    try {
      const catList = (categories || []).map((c) => c.name).filter(Boolean);
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `You help a user refine a saved "second brain" thought. Apply the user's instruction and return the updated thought as JSON.

Current thought:
Title: ${thought.title}
Content: ${thought.content}
Tags: ${thought.tags}
Category: ${thought.category}
Brain: ${thought.brain_type}

User's instruction: "${instruction}"

Return JSON with: title (string), content (string), tags (array of short strings), category (string, must be one of: ${
          catList.length ? catList.join(", ") : "(none)"
        }; use empty string if none fit), brain_type (one of THINK, DO, REMEMBER, CONNECT).`,
        response_json_schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            content: { type: "string" },
            tags: { type: "array", items: { type: "string" } },
            category: { type: "string" },
            brain_type: { type: "string", enum: ["THINK", "DO", "REMEMBER", "CONNECT"] },
          },
          required: ["title", "content", "tags", "category", "brain_type"],
        },
      });
      const parsed = typeof res === "string" ? JSON.parse(res) : res;
      onApplied({
        title: parsed.title || thought.title,
        content: parsed.content || thought.content,
        tags: (parsed.tags || []).join(", "),
        category: parsed.category || "",
        brain_type: parsed.brain_type || thought.brain_type,
      });
      setInstruction("");
    } catch (e) {
      // ignore
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-3xl border border-border/40 bg-muted/20 p-4 space-y-3">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5" /> Ask your assistant to edit
      </p>
      <div className="flex items-center gap-2">
        <VoiceRecorder onTranscript={(t) => setInstruction((s) => (s ? s + " " : "") + t)} />
        <input
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          placeholder="e.g. 'add a reminder to call the bank' or tap the mic"
          className="flex-1 h-10 rounded-full bg-background border border-border/40 px-4 text-sm outline-none focus:ring-1 focus:ring-primary"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !busy) apply();
          }}
        />
        <button
          type="button"
          onClick={apply}
          disabled={busy || !instruction.trim()}
          className="h-10 px-4 rounded-full bg-primary text-primary-foreground text-sm font-medium flex items-center gap-1.5 disabled:opacity-40 shrink-0"
        >
          {busy ? (
            <span className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          Apply
        </button>
      </div>
    </div>
  );
}