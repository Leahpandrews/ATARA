import { Volume2, Square } from "lucide-react";
import { useAiVoice } from "@/hooks/useAiVoice";

/**
 * Small play/stop button that reads text out loud using the user's
 * chosen AI voice and playback speed (set in Settings → AI Preferences).
 * Uses the browser's built-in SpeechSynthesis API (free, instant, no network).
 * Clicking play cancels any other speech in progress first.
 */
export default function ReadAloudButton({ text, className = "", label }) {
  const { speaking, supported, toggle } = useAiVoice();

  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={(e) => {
        e?.stopPropagation?.();
        toggle(text);
      }}
      title={speaking ? "Stop reading" : "Read aloud"}
      aria-label={speaking ? "Stop reading" : "Read aloud"}
      className={`inline-flex items-center gap-1 transition-colors ${className}`}
    >
      {speaking
        ? <Square className="w-3.5 h-3.5" fill="currentColor" />
        : <Volume2 className="w-3.5 h-3.5" />}
      {label && <span>{speaking ? "Stop" : label}</span>}
    </button>
  );
}