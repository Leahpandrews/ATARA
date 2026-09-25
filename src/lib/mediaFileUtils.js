import { base44 } from "@/api/base44Client";

// Formats supported by the TranscribeAudio integration.
const AUDIO_EXT = /\.(ogg|oga|mp3|wav|webm|m4a|mp4|mpeg|mpga|flac)$/i;

export function isAudioFile(name, contentType) {
  if (contentType && /^audio\//i.test(contentType)) return true;
  return AUDIO_EXT.test(name || "");
}

// Document types ExtractDataFromUploadedFile handles well.
const DOC_EXT = /\.(pdf|csv|xlsx?|json|html?|txt|md|rtf|docx?)$/i;
const DOC_TYPES = [
  "application/pdf",
  "text/csv",
  "application/json",
  "text/html",
  "text/plain",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];

export function isDocumentFile(name, contentType) {
  if (contentType && DOC_TYPES.includes(contentType)) return true;
  return DOC_EXT.test(name || "");
}

// Read an audio file's duration in seconds (for voice-usage metering).
export function getAudioDurationSeconds(file) {
  return new Promise((resolve) => {
    try {
      const url = URL.createObjectURL(file);
      const audio = document.createElement("audio");
      audio.preload = "metadata";
      audio.onloadedmetadata = () => {
        URL.revokeObjectURL(url);
        resolve(Math.max(1, Math.ceil(audio.duration || 1)));
      };
      audio.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(1);
      };
      audio.src = url;
    } catch (e) {
      resolve(1);
    }
  });
}

// Transcribe an uploaded audio file URL to text.
// Transcribe an uploaded audio file URL to text.
// Routes through the transcribe-audio backend function which checks the
// user's voice_seconds entitlement and records usage server-side.
export async function transcribeAudioUrl(audioUrl) {
  const res = await base44.functions.invoke("transcribe-audio", { audioUrl });
  return res?.data?.transcript || "";
}

// Extract readable text from an uploaded document (PDF, CSV, XLSX, JSON, HTML…).
// Routes through the extract-file backend function which checks the user's
// photo_doc entitlement and records usage server-side.
export async function extractFileText(fileUrl) {
  const res = await base44.functions.invoke("extract-file", { fileUrl });
  return res?.data?.text || "";
}