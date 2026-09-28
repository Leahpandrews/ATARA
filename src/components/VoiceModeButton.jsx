import { useState, useRef, useEffect, useCallback } from "react";
import { Volume2, Square, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

/**
 * Premium Voice Mode button — generates high-quality speech (MP3) from text
 * via the generate-speech backend function and plays it back. This is distinct
 * from the free ReadAloudButton (browser SpeechSynthesis): Voice Mode uses
 * server-side GenerateSpeech for a consistent, natural voice across all devices.
 *
 * Props:
 *  - text:     the text to speak
 *  - autoPlay: if true, generates + plays automatically on mount
 *  - onUpgrade: callback when the user's plan doesn't include Voice Mode
 *  - label:    button text (default "Hear it")
 */
export default function VoiceModeButton({ text, autoPlay = false, onUpgrade, className = "", label = "Hear it" }) {
  const [state, setState] = useState("idle"); // idle | loading | playing | error
  const audioRef = useRef(null);
  const autoPlayRef = useRef(autoPlay);
  autoPlayRef.current = autoPlay;

  const play = useCallback(async () => {
    if (!text) return;
    setState("loading");
    try {
      const res = await base44.functions.invoke("generate-speech", { text });
      const url = res?.data?.url;
      if (!url) throw new Error("No audio URL returned");
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => setState("idle");
      audio.onerror = () => setState("error");
      await audio.play();
      setState("playing");
    } catch (e) {
      const msg = e?.response?.data?.error || e?.message || "";
      if (msg === "upgrade_required" || msg.includes("upgrade")) {
        onUpgrade?.();
        setState("idle");
      } else {
        setState("error");
      }
    }
  }, [text, onUpgrade]);

  useEffect(() => {
    if (autoPlayRef.current && text) {
      play();
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [play, text]);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setState("idle");
  }, []);

  const toggle = () => {
    if (state === "playing") stop();
    else if (state === "idle" || state === "error") play();
  };

  if (!text) return null;

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={state === "loading"}
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
        state === "playing"
          ? "bg-primary/15 text-primary"
          : state === "loading"
          ? "bg-muted text-muted-foreground"
          : state === "error"
          ? "bg-destructive/10 text-destructive"
          : "bg-muted/50 text-foreground hover:bg-muted"
      } ${className}`}
    >
      {state === "loading" ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : state === "playing" ? (
        <Square className="w-4 h-4" fill="currentColor" />
      ) : (
        <Volume2 className="w-4 h-4" />
      )}
      <span>
        {state === "loading"
          ? "Generating…"
          : state === "playing"
          ? "Stop"
          : state === "error"
          ? "Try again"
          : label}
      </span>
    </button>
  );
}