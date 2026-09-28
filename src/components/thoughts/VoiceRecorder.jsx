import { useVoiceCapture } from "@/hooks/useVoiceCapture";
import { Mic, Square, Loader2 } from "lucide-react";

/**
 * Voice recorder for assistant interactions — ChatGPT-style voice capture.
 * Records audio, uploads, and transcribes + cleans via the transcribe-audio
 * backend function (Whisper + LLM cleanup). Routes through the backend
 * function so entitlement checks and usage tracking apply server-side.
 */
export default function VoiceRecorder({ onTranscript, disabled }) {
  const { state, start, stop } = useVoiceCapture();

  const handleClick = async () => {
    if (state === "idle") {
      await start();
    } else if (state === "recording") {
      const transcript = await stop();
      if (transcript) onTranscript?.(transcript);
    }
  };

  return (
    <button
      type="button"
      disabled={disabled || state === "processing"}
      onClick={handleClick}
      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
        state === "recording"
          ? "bg-red-100 text-red-600"
          : state === "processing"
          ? "bg-muted/60 text-muted-foreground"
          : "bg-muted/60 text-muted-foreground"
      }`}
      title={state === "recording" ? "Stop recording" : state === "processing" ? "Transcribing…" : "Speak to your assistant"}
    >
      {state === "processing" ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : state === "recording" ? (
        <Square className="w-4 h-4" />
      ) : (
        <Mic className="w-4 h-4" />
      )}
    </button>
  );
}