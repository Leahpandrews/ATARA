import { useRef, useEffect } from "react";
import { Mic, Square, Loader2 } from "lucide-react";
import { useVoiceCapture } from "@/hooks/useVoiceCapture";

/**
 * Reusable dictation button — ChatGPT-style voice capture.
 * Tap to start recording, tap to stop. Audio is uploaded, transcribed with
 * Whisper, and cleaned by an LLM (punctuation added, misspellings fixed,
 * duplicate words removed — no need to speak punctuation). The cleaned text
 * is appended to whatever is already in the bound field.
 *
 * Controlled model: pass the current `value` and an `onChange` setter.
 */
export default function DictateButton({ value, onChange, lang = "en-US", className = "", autoStart = false }) {
  const { state, start, stop } = useVoiceCapture();
  const valueRef = useRef(value);
  valueRef.current = value;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const autoStartRef = useRef(autoStart);

  // autoStart: attempt to begin recording on mount (may fail without a user
  // gesture in some browsers — falls back to idle so the user can tap instead).
  useEffect(() => {
    if (autoStartRef.current) {
      start();
    }
  }, [start]);

  const toggle = async () => {
    if (state === "idle") {
      await start();
    } else if (state === "recording") {
      const transcript = await stop();
      if (transcript) {
        const current = valueRef.current || "";
        const merged = (current + " " + transcript).replace(/\s+/g, " ").trim();
        onChangeRef.current?.(merged);
      }
    }
    // processing: button is disabled, no action
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={state === "processing"}
      title={state === "recording" ? "Stop recording" : state === "processing" ? "Transcribing…" : "Dictate"}
      className={`shrink-0 rounded-full flex items-center justify-center transition-colors ${
        state === "recording"
          ? "bg-destructive/15 text-destructive animate-pulse"
          : state === "processing"
          ? "text-muted-foreground"
          : "text-muted-foreground hover:text-foreground"
      } ${className}`}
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