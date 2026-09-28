// Generate Speech — high-quality TTS for premium Voice Mode.
// Gates GenerateSpeech behind the user's plan (Plus/Premium only) and
// returns an MP3 URL the client plays. The user's chosen AI voice is
// mapped to the closest GenerateSpeech-supported voice.

import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import { checkEntitlement } from "../../shared/entitlementCheck.ts";

// GenerateSpeech supports: river, honey, sunny, storm, spark.
// Sage and jade (persona-only voices) map to the closest supported voice.
const VOICE_MAP: Record<string, string> = {
  river: "river",
  honey: "honey",
  sunny: "sunny",
  storm: "storm",
  spark: "spark",
  sage: "storm",
  jade: "sunny",
};

export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { text } = body;
    if (typeof text !== "string" || !text.trim() || text.length > 5000) {
      return Response.json({ error: "Invalid input" }, { status: 400 });
    }

    const db = base44.asServiceRole;
    const check = await checkEntitlement(db, user.id, "voice_mode");
    if (!check.allowed) {
      return Response.json({ error: "upgrade_required", reason: check.reason }, { status: 403 });
    }

    const voiceId = VOICE_MAP[user.ai_voice] || "river";
    const res = await db.integrations.Core.GenerateSpeech({ text, voice: voiceId });
    const url = res?.url;
    if (!url) return Response.json({ error: "Speech generation failed" }, { status: 500 });

    return Response.json({ url });
  } catch (error) {
    console.error("generate-speech error", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}