import { useState, useEffect, useRef } from "react";
import { Volume2, Square } from "lucide-react";

/**
 * Plays a quick text-to-speech preview using the browser's SpeechSynthesis API.
 * Picks a specific system voice from `preferredVoices` (case-insensitive partial match)
 * so different options sound genuinely different.
 */
export default function VoicePreviewButton({ text, rate = 1, pitch = 1, preferredVoices = [], className = "" }) {
  const [playing, setPlaying] = useState(false);
  const [voices, setVoices] = useState([]);
  const utterRef = useRef(null);

  useEffect(() => {
    if (!window.speechSynthesis) return;
    const loadVoices = () => {
      const v = window.speechSynthesis.getVoices() || [];
      if (v.length) setVoices(v);
    };
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
  }, []);

  const pickVoice = () => {
    if (!voices.length) return null;
    for (const name of preferredVoices) {
      const match = voices.find((v) => v.name.toLowerCase().includes(name.toLowerCase()));
      if (match) return match;
    }
    return null;
  };

  const handlePlay = (e) => {
    e?.stopPropagation?.();
    if (!window.speechSynthesis) return;

    window.speechSynthesis.cancel();

    if (playing) {
      setPlaying(false);
      return;
    }

    const u = new SpeechSynthesisUtterance(text);
    u.rate = rate;
    u.pitch = pitch;
    const v = pickVoice();
    if (v) u.voice = v;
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