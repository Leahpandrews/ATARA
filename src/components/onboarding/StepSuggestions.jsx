import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Sparkles, Check } from "lucide-react";
import OnboardingActions from "./OnboardingActions";

const FALLBACK_SUGGESTIONS = [
  "Nice to meet you! I can't wait to help you organize your life.",
  "Capture your first thought — just type, speak, or snap a photo and I'll sort it into the right place.",
  "Set a reminder on any thought so it nudges you at the right time.",
];

export default function StepSuggestions({ bio, folders, onNext, onSkip }) {
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState([]);
  const [selected, setSelected] = useState({});

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await base44.integrations.Core.InvokeLLM({
          prompt: `A user just set up their ATARA second-brain app. They described themselves as: "${bio || "(no details provided yet)"}". They created these folders: ${folders
            .map((f) => f.name)
            .join(", ") || "(none yet)"}. Based on what they shared, suggest 3 to 5 specific, actionable ways the AI assistant could organize their content or which features would help them most. You MUST always return at least 2 suggestions — never return an empty array. If the user gave little detail, suggest broadly useful starting points (e.g. capturing a first thought, setting up a reminder, trying voice capture). Keep each suggestion to one short, friendly sentence. Start with a warm tone in the first suggestion (e.g. "Nice to meet you! I can't wait to help you organize your life.").`,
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
        if (active) {
          const list = (res?.suggestions || []).filter((s) => typeof s === "string" && s.trim());
          setSuggestions(list.length ? list : FALLBACK_SUGGESTIONS);
        }
      } catch {
        if (active) setSuggestions(FALLBACK_SUGGESTIONS);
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
          {suggestions.map((s, i) => {
            const isSelected = !!selected[i];
            return (
              <li
                key={i}
                onClick={() => setSelected((prev) => ({ ...prev, [i]: !prev[i] }))}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected((prev) => ({ ...prev, [i]: !prev[i] }));
                  }
                }}
                className={`flex items-start gap-3 p-4 rounded-2xl bg-card border transition-colors cursor-pointer select-none ${
                  isSelected
                    ? "border-primary bg-primary/5"
                    : "border-border/40 hover:border-border"
                }`}
              >
                {isSelected ? (
                  <div className="w-5 h-5 shrink-0 mt-0.5 rounded-full bg-primary flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 text-primary-foreground" />
                  </div>
                ) : (
                  <Sparkles className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                )}
                <span className="text-sm text-foreground leading-relaxed">{s}</span>
              </li>
            );
          })}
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