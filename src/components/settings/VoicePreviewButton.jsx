import { useState, useRef } from "react";
import { Volume2, Loader2, Square } from "lucide-react";

/**
 * Plays a quick text-to-speech preview using the browser's SpeechSynthesis API.
 * Props:
 * - text: the sample line to speak
 * - rate: speech rate (0.5–2, default 1)
 * - pitch: voice pitch (0–2, default 1)
 * - size: icon button size class
 */
export default function VoicePreviewButton({ text, rate = 1, pitch = 1, className = "" }) {
  const [playing, setPlaying] = useState(false);
  const utterRef = useRef(null);

  const handlePlay = (e) => {
    e?.stopPropagation?.();
    if (!window.speechSynthesis) return;

    // stop any current speech
    window.speechSynthesis.cancel();

    if (playing) {
      setPlaying(false);
      return;
    }

    const u = new SpeechSynthesisUtterance(text);
    u.rate = rate;
    u.pitch = pitch;
    u.onend = () => setPlaying(false);
    u.onerror = () => setPlaying(false);
    utterRef.current = u;
    setPlaying(true);
    window.speechSynthesis.speak(u);
  };

  return (
    <button
      type="button"
      onClick={handlePlay}
      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
        playing ? "bg-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground hover:bg-primary/10 hover:text-primary"
      } ${className}`}
      aria-label="Preview voice"
    >
      {playing ? <Square className="w-4 h-4 fill-current" /> : <Volume2 className="w-4 h-4" />}
    </button>
  );
}