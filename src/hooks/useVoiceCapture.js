import { useRef, useState, useCallback, useEffect } from "react";
import { base44 } from "@/api/base44Client";

/**
 * Shared voice capture hook — records audio with MediaRecorder, uploads it,
 * and transcribes + cleans the text via the transcribe-audio backend function
 * (Whisper + LLM cleanup). This is the single voice pipeline used across the
 * app: DictateButton, VoiceRecorder, and onboarding all share it.
 *
 * ChatGPT-style UX: tap to start recording, tap to stop, AI processes and
 * returns cleaned text (punctuation added, misspellings fixed, duplicate
 * words removed — no need to speak punctuation).
 *
 * Returns:
 *   state: "idle" | "recording" | "processing"
 *   start: () => Promise<void>  — begin recording (requests mic permission)
 *   stop:  () => Promise<string|null>  — stop, upload, transcribe, return text
 *   cleanup: () => void  — release mic tracks (called automatically on unmount)
 */
export function useVoiceCapture() {
  const [state, setState] = useState("idle");
  const mediaRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);
  const stopResolveRef = useRef(null);

  const cleanup = useCallback(() => {
    try {
      if (mediaRef.current && mediaRef.current.state !== "inactive") {
        mediaRef.current.stop();
      }
    } catch (e) {}
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    mediaRef.current = null;
  }, []);

  useEffect(() => () => cleanup(), [cleanup]);

  const start = useCallback(async () => {
    if (mediaRef.current) return; // already recording
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      // iOS Safari doesn't support audio/webm — detect best supported format
      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : MediaRecorder.isTypeSupported("audio/mp4")
        ? "audio/mp4"
        : "";
      const mr = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mr.ondataavailable = (e) => {
        if (e.data.size) chunksRef.current.push(e.data);
      };
      mr.start();
      mediaRef.current = mr;
      setState("recording");
    } catch (e) {
      cleanup();
      setState("idle");
    }
  }, [cleanup]);

  const stop = useCallback(() => {
    return new Promise((resolve) => {
      const mr = mediaRef.current;
      if (!mr || mr.state === "inactive") {
        resolve(null);
        return;
      }
      stopResolveRef.current = resolve;
      mr.onstop = async () => {
        setState("processing");
        try {
          const type = mr.mimeType || "audio/webm";
          const ext = type.includes("mp4") ? "m4a" : "webm";
          const blob = new Blob(chunksRef.current, { type });
          const file = new File([blob], `voice.${ext}`, { type });
          const up = await base44.integrations.Core.UploadPublicFile({ file });
          const res = await base44.functions.invoke("transcribe-audio", { audioUrl: up.file_url });
          const transcript = res?.data?.transcript || "";
          stopResolveRef.current?.(transcript);
        } catch (e) {
          stopResolveRef.current?.(null);
        } finally {
          cleanup();
          setState("idle");
          stopResolveRef.current = null;
        }
      };
      mr.stop();
    });
  }, [cleanup]);

  return { state, start, stop, cleanup };
}