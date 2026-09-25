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
    const { audioUrl } = body;
    if (typeof audioUrl !== "string" || !audioUrl.startsWith("http")) {
      return Response.json({ error: "Invalid audio URL" }, { status: 400 });
    }

    const db = base44.asServiceRole;
    const check = await checkEntitlement(db, user.id, "voice_seconds");
    if (!check.allowed) {
      return Response.json({ error: "limit_reached", reason: check.reason }, { status: 403 });
    }

    const res = await db.integrations.Core.TranscribeAudio({ audio_url: audioUrl });
    const transcript = typeof res === "string" ? res : res?.text || res?.transcript || "";

    // Estimate duration server-side: ~2.5 words per second (150 wpm speaking rate)
    const wordCount = transcript.split(/\s+/).filter(Boolean).length;
    const estimatedSeconds = Math.max(1, Math.ceil(wordCount / 2.5));

    await recordUsage(db, check.entitlement, "voice_seconds", estimatedSeconds);

    return Response.json({ transcript });
  } catch (error) {
    console.error("transcribe-audio error", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}