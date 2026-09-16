import { useState, useRef } from "react";
import { Mic, Square } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function VoiceRecorder({ onTranscript, disabled }) {
  const [recording, setRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const mediaRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);

  const start = async () => {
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
      mr.onstop = async () => {
        setProcessing(true);
        try {
          const type = mr.mimeType || "audio/webm";
          const ext = type.includes("mp4") ? "m4a" : "webm";
          const blob = new Blob(chunksRef.current, { type });
          const file = new File([blob], `voice.${ext}`, { type });
          const up = await base44.integrations.Core.UploadFile({ file });
          const t = await base44.integrations.Core.TranscribeAudio({ audio_url: up.file_url });
          onTranscript(typeof t === "string" ? t : (t?.text || ""));
        } catch (e) {
          // ignore transcription errors
        } finally {
          setProcessing(false);
          if (streamRef.current) streamRef.current.getTracks().forEach((tr) => tr.stop());
        }
      };
      mr.start();
      mediaRef.current = mr;
      setRecording(true);
    } catch (e) {
      setRecording(false);
    }
  };

  const stop = () => {
    if (mediaRef.current && mediaRef.current.state !== "inactive") mediaRef.current.stop();
    setRecording(false);
  };

  return (
    <button
      type="button"
      disabled={disabled || processing}
      onClick={recording ? stop : start}
      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
        recording ? "bg-red-100 text-red-600" : "bg-muted/60 text-muted-foreground"
      }`}
      title={recording ? "Stop recording" : "Speak to your assistant"}
    >
      {processing ? (
        <span className="w-4 h-4 border-2 border-muted-foreground border-t-transparent rounded-full animate-spin" />
      ) : recording ? (
        <Square className="w-4 h-4" />
      ) : (
        <Mic className="w-4 h-4" />
      )}
    </button>
  );
}