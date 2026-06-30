import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Sparkles } from "lucide-react";
import OnboardingActions from "./OnboardingActions";

export default function StepSuggestions({ bio, folders, onNext, onSkip }) {
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await base44.integrations.Core.InvokeLLM({
          prompt: `A user just set up their BrainDump second-brain app. They described themselves as: "${bio || "(no details provided yet)"}". They created these folders: ${folders
            .map((f) => f.name)
            .join(", ")}. Suggest 3 to 5 specific, actionable ways the AI assistant could organize their content or which features would help them most, given what they shared. Keep each suggestion to one short, friendly sentence.`,
          response_json_schema: {
            type: "object",
            properties: {
              suggestions: {
                type: "array",
                items: { type: "string" },
              },
            },
            required: ["suggestions"],
          },
        });
        if (active) setSuggestions(res?.suggestions || []);
      } catch {
        if (active) setSuggestions([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex flex-col h-full">
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <Loader2 className="w-6 h-6 animate-spin mb-3" />
          <p className="text-sm">Thinking about what'll help you most...</p>
        </div>
      ) : suggestions.length ? (
        <ul className="space-y-3">
          {suggestions.map((s, i) => (
            <li
              key={i}
              className="flex items-start gap-3 p-4 rounded-2xl bg-card border border-border/40"
            >
              <Sparkles className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <span className="text-sm text-foreground leading-relaxed">{s}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground py-8">
          No suggestions for now — you can refine your setup anytime from your profile.
        </p>
      )}
      <div className="flex-1" />
      <OnboardingActions onContinue={onNext} onSkip={onSkip} loading={loading} />
    </div>
  );
}