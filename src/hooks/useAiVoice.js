import { useState, useEffect, useRef, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { voiceOptions } from "@/components/settings/aiPersonas";

/**
 * Shared hook for speaking text aloud with the user's chosen AI voice
 * and playback speed. Uses the browser's built-in SpeechSynthesis API
 * (free, instant, no network call). Maps the user's `ai_voice` pick
 * (river, honey, sunny, storm, spark, sage, jade) to the closest
 * available system voice, and applies their `ai_speech_speed` setting.
 *
 * Used by ReadAloudButton across the app so every read-aloud button
 * respects the user's AI voice preferences.
 */
export function useAiVoice() {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(true);
  const [voices, setVoices] = useState([]);
  const utterRef = useRef(null);

  // User voice settings (loaded once, cached in refs)
  const voiceIdRef = useRef("river");
  const speedRef = useRef(1);
  const loadedRef = useRef(false);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && !!window.speechSynthesis);
    if (!window.speechSynthesis) return;

    const loadVoices = () => {
      const v = window.speechSynthesis.getVoices() || [];
      if (v.length) setVoices(v);
    };
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
      try { window.speechSynthesis?.cancel(); } catch (e) {}
    };
  }, []);

  useEffect(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;
    (async () => {
      try {
        const me = await base44.auth.me();
        voiceIdRef.current = me.ai_voice || "river";
        speedRef.current = me.ai_speech_speed ?? 1;
      } catch (e) {}
    })();
  }, []);

  const pickSystemVoice = useCallback(() => {
    if (!voices.length) return null;
    const option = voiceOptions.find((v) => v.id === voiceIdRef.current);
    if (!option) return null;
    for (const name of option.preferredVoices || []) {
      const match = voices.find((v) => v.name.toLowerCase().includes(name.toLowerCase()));
      if (match) return match;
    }
    return null;
  }, [voices]);

  const speak = useCallback((text) => {
    const synth = window.speechSynthesis;
    if (!synth || !text) return;
    synth.cancel();
    const option = voiceOptions.find((v) => v.id === voiceIdRef.current) || voiceOptions[0];
    const u = new SpeechSynthesisUtterance(text);
    const v = pickSystemVoice();
    if (v) u.voice = v;
    // Combine the voice's base rate (character) with the user's speed setting, clamped.
    u.rate = Math.min(2, Math.max(0.5, (option.rate || 1) * speedRef.current));
    u.pitch = option.pitch ?? 1;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    utterRef.current = u;
    synth.speak(u);
    setSpeaking(true);
  }, [pickSystemVoice]);

  const stop = useCallback(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    setSpeaking(false);
  }, []);

  const toggle = useCallback((text) => {
    if (speaking) {
      stop();
    } else {
      speak(text);
    }
  }, [speaking, speak, stop]);

  return { speaking, supported, speak, stop, toggle };
}