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
export async function transcribeAudioUrl(audioUrl) {
  const res = await base44.integrations.Core.TranscribeAudio({ audio_url: audioUrl });
  return typeof res === "string" ? res : res?.text || res?.transcript || "";
}

// Extract readable text from an uploaded document (PDF, CSV, XLSX, JSON, HTML…).
export async function extractFileText(fileUrl) {
  const res = await base44.integrations.Core.ExtractDataFromUploadedFile({
    file_url: fileUrl,
    json_schema: {
      type: "object",
      properties: { text: { type: "string" } },
      required: ["text"],
    },
  });
  if (!res || res.status !== "success") return "";
  const out = res.output;
  if (typeof out === "string") return out;
  if (Array.isArray(out)) {
    return out
      .map((r) => (typeof r === "string" ? r : Object.values(r).join(" ")))
      .join("\n");
  }
  if (out && typeof out === "object") return out.text || Object.values(out).join(" ");
  return "";
}