import { createClientFromRequest } from "npm:@base44/sdk@0.8.44";

// Increments a metered usage counter for the signed-in user, resetting the monthly window
// when it rolls over. Runs as service role so the Entitlement row (admin-write RLS) is
// trustworthy — a client cannot forge or roll back counters.

const PERIOD_MS = 30 * 24 * 60 * 60 * 1000;
const FIELDS = ["ask_atara", "voice_seconds", "photo_doc", "weekly_review", "smart_search"];

export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const feature = String(body.feature ?? "");
    const amount = Number(body.amount ?? 1);
    if (!FIELDS.includes(feature) || !(amount > 0)) {
      return Response.json({ error: "Invalid feature or amount" }, { status: 400 });
    }

    const db = base44.asServiceRole;
    const existing = await db.entities.Entitlement.filter({ user_id: user.id });
    let ent = existing?.[0];
    const now = new Date();
    const periodStart = ent?.period_start ? new Date(ent.period_start) : null;
    const periodExpired = !periodStart || now.getTime() - periodStart.getTime() > PERIOD_MS;

    if (!ent) {
      ent = await db.entities.Entitlement.create({
        user_id: user.id,
        plan: "free",
        subscription_status: "none",
        period_start: now.toISOString(),
        usage_ask_atara: 0,
        usage_voice_seconds: 0,
        usage_photo_doc: 0,
        usage_weekly_review: 0,
        usage_smart_search: 0,
      });
    }

    if (periodExpired) {
      // Atomically reset all counters and start a new period. Conditional on
      // the stale period_start so only one concurrent request performs the reset.
      await db.entities.Entitlement.updateMany(
        { id: ent.id, period_start: ent.period_start || null },
        {
          $set: {
            period_start: now.toISOString(),
            usage_ask_atara: 0,
            usage_voice_seconds: 0,
            usage_photo_doc: 0,
            usage_weekly_review: 0,
            usage_smart_search: 0,
          },
        }
      );
    }

    // Atomically increment — $inc is serialized per-document, preventing lost
    // updates under concurrent requests.
    await db.entities.Entitlement.updateMany(
      { id: ent.id },
      { $inc: { [`usage_${feature}`]: amount } }
    );
    return Response.json({ ok: true, reset: periodExpired });
  } catch (error) {
    console.error("trackUsage error", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}