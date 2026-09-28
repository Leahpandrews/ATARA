import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Bot } from "lucide-react";
import { base44 } from "@/api/base44Client";
import DictateButton from "@/components/DictateButton";
import OnboardingActions from "./OnboardingActions";

export default function StepAiName({ value, onChange, onNext, onSkip }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleContinue = async () => {
    if (!value.trim()) {
      onNext();
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a content moderator. A user wants to name their AI assistant "${value}". Decide whether this name is clean, friendly, and appropriate — not offensive, vulgar, sexual, hateful, harassing, or otherwise inappropriate. Reply with appropriate=true if it's fine, or appropriate=false with a short, gentle reason if it isn't.`,
        response_json_schema: {
          type: "object",
          properties: {
            appropriate: { type: "boolean" },
            reason: { type: "string" },
          },
          required: ["appropriate"],
        },
      });
      if (res?.appropriate) {
        onNext();
      } else {
        setError(res?.reason || "Let's pick a different, friendlier name.");
      }
    } catch {
      onNext();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="relative">
        <Bot className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          autoFocus
          placeholder="e.g. Jarvis, Pixie, Buddy..."
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setError("");
          }}
          onKeyDown={(e) => e.key === "Enter" && handleContinue()}
          className="pl-10 pr-11 h-14 text-base rounded-2xl"
        />
        <DictateButton value={value} onChange={onChange} className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9" />
      </div>
      {error && (
        <p className="text-sm text-destructive mt-3 leading-relaxed">{error}</p>
      )}
      <p className="text-xs text-muted-foreground mt-3">
        I'll check that it stays clean and friendly. You can rename me later.
      </p>
      <div className="flex-1" />
      <OnboardingActions
        onContinue={handleContinue}
        onSkip={onSkip}
        canContinue={true}
        loading={loading}
      />
    </div>
  );
}