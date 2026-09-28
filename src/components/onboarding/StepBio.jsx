import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, Loader2 } from "lucide-react";
import OnboardingActions from "./OnboardingActions";
import { useVoiceCapture } from "@/hooks/useVoiceCapture";

const MAX_WORDS = 1000;

export default function StepBio({ value, onChange, onNext, onSkip }) {
  const { state, start, stop } = useVoiceCapture();
  const words = value.trim() ? value.trim().split(/\s+/).filter(Boolean).length : 0;

  const enforce = (text) => {
    const ws = text.trim().split(/\s+/).filter(Boolean);
    if (ws.length > MAX_WORDS) return ws.slice(0, MAX_WORDS).join(" ");
    return text;
  };

  const toggleListen = async () => {
    if (state === "idle") {
      await start();
    } else if (state === "recording") {
      const transcript = await stop();
      if (transcript) {
        onChange(enforce((value ? value + " " : "") + transcript.trim()));
      }
    }
  };

  const isListening = state === "recording";
  const isProcessing = state === "processing";

  return (
    <div className="flex flex-col h-full">
      <div className="relative">
        <Textarea
          value={value}
          onChange={(e) => onChange(enforce(e.target.value))}
          placeholder="I'm a marketing manager, married with two kids, love hiking and cooking..."
          className="min-h-[160px] rounded-2xl text-base resize-none pr-24"
        />
        <Button
          type="button"
          size="sm"
          variant={isListening ? "destructive" : "outline"}
          onClick={toggleListen}
          disabled={isProcessing}
          className="absolute right-2 bottom-2 rounded-full"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 mr-1 animate-spin" /> Transcribing…
            </>
          ) : isListening ? (
            <>
              <MicOff className="w-4 h-4 mr-1" /> Stop
            </>
          ) : (
            <>
              <Mic className="w-4 h-4 mr-1" /> Dictate
            </>
          )}
        </Button>
      </div>
      <p
        className={`text-xs mt-2 ${
          words >= MAX_WORDS ? "text-destructive" : "text-muted-foreground"
        }`}
      >
        {words} / {MAX_WORDS} words
      </p>
      <div className="flex-1" />
      <OnboardingActions
        onContinue={onNext}
        onSkip={onSkip}
        canContinue={words <= MAX_WORDS}
      />
    </div>
  );
}