// Voice transcription — server-side gated call to TranscribeAudio.
// Checks the user's voice_seconds entitlement before transcribing, then
// records usage. Duration is estimated server-side from the transcript word
// count (not trusted from the client) to prevent under-reporting.

import { createClientFromRequest } from "npm:@base44/sdk@0.8.49";
import { checkEntitlement, recordUsage } from "../../shared/entitlementCheck.ts";

export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { audioUrl, clean } = body;
    if (typeof audioUrl !== "string" || !audioUrl.startsWith("http")) {
      return Response.json({ error: "Invalid audio URL" }, { status: 400 });
    }

    const db = base44.asServiceRole;
    const check = await checkEntitlement(db, user.id, "voice_seconds");
    if (!check.allowed) {
      return Response.json({ error: "limit_reached", reason: check.reason }, { status: 403 });
    }

    const res = await db.integrations.Core.TranscribeAudio({ audio_url: audioUrl });
    const rawTranscript = typeof res === "string" ? res : res?.text || res?.transcript || "";

    // Estimate duration server-side: ~2.5 words per second (150 wpm speaking rate)
    const wordCount = rawTranscript.split(/\s+/).filter(Boolean).length;
    const estimatedSeconds = Math.max(1, Math.ceil(wordCount / 2.5));

    await recordUsage(db, check.entitlement, "voice_seconds", estimatedSeconds);

    // AI cleanup: fix misspellings, remove duplicate/stuttered words, add punctuation.
    // The user should not need to verbally say punctuation — the LLM formats the
    // raw Whisper transcript into natural readable text (like ChatGPT voice).
    let transcript = rawTranscript;
    if (clean !== false && rawTranscript.trim().length >= 3) {
      try {
        const llmRes = await db.integrations.Core.InvokeLLM({
          prompt: `You are a speech-to-text cleanup assistant. Clean up the following voice transcription by:
- Fixing misspelled words and homophone errors (e.g., "their" vs "there")
- Removing accidentally repeated words, false starts, and stutters (e.g., "I went to the the store" → "I went to the store")
- Adding natural punctuation (commas, periods, question marks, exclamation marks)
- Capitalizing the first letter of sentences and proper nouns
- Formatting as natural, readable text

Rules:
- Do NOT change the meaning, add information, or remove information
- Do NOT formalize the tone or change the speaker's voice
- Keep it in the same language as the input
- If the text is already clean, return it as-is
- Return ONLY the cleaned text, no explanations or quotes

Transcript: "${rawTranscript}"`,
          model: "gpt_5_mini",
        });
        const cleaned = typeof llmRes === "string" ? llmRes.trim() : "";
        if (cleaned) transcript = cleaned;
      } catch (e) {
        // If cleanup fails, return the raw transcript
      }
    }

    return Response.json({ transcript });
  } catch (error) {
    console.error("transcribe-audio error", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}