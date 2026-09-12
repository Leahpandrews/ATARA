import { useState, useEffect, useRef } from "react";
import { Volume2, Square } from "lucide-react";

/**
 * Small play/stop button that reads text out loud using the browser's
 * built-in SpeechSynthesis API (free, instant, no network call).
 * Clicking play cancels any other speech in progress first.
 */
export default function ReadAloudButton({ text, className = "", label }) {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(true);
  const utterRef = useRef(null);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && !!window.speechSynthesis);
    return () => {
      try {
        window.speechSynthesis?.cancel();
      } catch (e) {}
    };
  }, []);

  const toggle = (e) => {
    e?.stopPropagation?.();
    const synth = window.speechSynthesis;
    if (!synth) return;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text || "");
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    utterRef.current = u;
    synth.speak(u);
    setSpeaking(true);
  };

  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={toggle}
      title={speaking ? "Stop reading" : "Read aloud"}
      aria-label={speaking ? "Stop reading" : "Read aloud"}
      className={`inline-flex items-center gap-1 transition-colors ${className}`}
    >
      {speaking ? <Square className="w-3.5 h-3.5" fill="currentColor" /> : <Volume2 className="w-3.5 h-3.5" />}
      {label && <span>{speaking ? "Stop" : label}</span>}
    </button>
  );
}