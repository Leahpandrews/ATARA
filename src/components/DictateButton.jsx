import { useRef, useState, useEffect } from "react";
import { Mic } from "lucide-react";

/**
 * Reusable dictation button.
 * Controlled model: pass the current `value` and an `onChange` setter.
 * Dictated speech is appended to whatever is already in the bound field,
 * so you can drop this next to any input/textarea and name it whatever you like.
 */
export default function DictateButton({ value, onChange, lang = "en-US", className = "", autoStart = false }) {
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);
  const baseRef = useRef("");
  const finalRef = useRef("");
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const autoStartRef = useRef(autoStart);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.continuous = false;
    rec.interimResults = true;
    rec.lang = lang;
    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalRef.current += t;
        else interim += t;
      }
      const merged = (baseRef.current + " " + finalRef.current + " " + interim).replace(/\s+/g, " ").trim();
      onChangeRef.current?.(merged);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recRef.current = rec;
    if (autoStartRef.current) {
      baseRef.current = value || "";
      finalRef.current = "";
      try {
        rec.start();
        setListening(true);
      } catch (e) {}
    }
    return () => {
      try {
        rec.stop();
      } catch (e) {}
    };
  }, [lang]);

  const toggle = () => {
    const rec = recRef.current;
    if (!rec) return;
    if (listening) {
      rec.stop();
      setListening(false);
      return;
    }
    baseRef.current = value || "";
    finalRef.current = "";
    try {
      rec.start();
      setListening(true);
    } catch (e) {}
  };

  return (
    <button
      type="button"
      onClick={toggle}
      title="Dictate"
      className={`shrink-0 rounded-full flex items-center justify-center transition-colors ${
        listening ? "bg-destructive/15 text-destructive animate-pulse" : "text-muted-foreground hover:text-foreground"
      } ${className}`}
    >
      <Mic className="w-4 h-4" />
    </button>
  );
}