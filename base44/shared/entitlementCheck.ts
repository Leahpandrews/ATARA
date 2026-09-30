// Server-side entitlement checking for metered AI features.
// Shared by all backend functions that gate Core integration calls behind
// the user's plan and usage counters. This is the authoritative enforcement
// layer — the client-side useEntitlements hook is only for UX pre-checks.

export const PLAN_LIMITS: Record<string, Record<string, number>> = {
  free: {
    ask_atara: 40,
    voice_seconds: 1800,
    photo_doc: 5,
    weekly_review: 1,
    smart_search: 0,
  },
  plus: {
    ask_atara: 200,
    voice_seconds: 7200,
    photo_doc: 50,
    weekly_review: 4,
    smart_search: Infinity,
  },
  premium: {
    ask_atara: Infinity,
    voice_seconds: Infinity,
    photo_doc: Infinity,
    weekly_review: Infinity,
    smart_search: Infinity,
  },
};

export const PLUS_ONLY_FEATURES = [
  "smart_search",
  "recurring_reminders",
  "premium_themes",
  "multiple_integrations",
  "today_focus_ai",
  "voice_mode",
  "custom_folders",
];

const PERIOD_MS = 30 * 24 * 60 * 60 * 1000;

const USAGE_FIELDS: Record<string, string> = {
  ask_atara: "usage_ask_atara",
  voice_seconds: "usage_voice_seconds",
  photo_doc: "usage_photo_doc",
  weekly_review: "usage_weekly_review",
  smart_search: "usage_smart_search",
};

// Returns the user's entitlement, creating a free one if none exists.
export async function getOrCreateEntitlement(db: any, userId: string) {
  const existing = await db.entities.Entitlement.filter({ user_id: userId });
  let ent = existing?.[0];
  if (!ent) {
    ent = await db.entities.Entitlement.create({
      user_id: userId,
      plan: "free",
      subscription_status: "none",
      period_start: new Date().toISOString(),
      usage_ask_atara: 0,
      usage_voice_seconds: 0,
      usage_photo_doc: 0,
      usage_weekly_review: 0,
      usage_smart_search: 0,
    });
  }
  return ent;
}

// Checks whether the user can use a metered feature.
// Returns { allowed, reason, entitlement, usage, limit }
export async function checkEntitlement(db: any, userId: string, feature: string) {
  const ent = await getOrCreateEntitlement(db, userId);
  const plan = ent.plan || "free";
  const limits = PLAN_LIMITS[plan] || PLAN_LIMITS.free;

  // Plus-only feature gate (hard gate by plan, not usage)
  if (PLUS_ONLY_FEATURES.includes(feature) && plan === "free") {
    return { allowed: false, reason: "upgrade_required", entitlement: ent, usage: 0, limit: 0 };
  }

  const limit = limits[feature];
  if (limit === undefined) return { allowed: true, reason: "", entitlement: ent, usage: 0, limit: Infinity };
  if (limit === Infinity) return { allowed: true, reason: "", entitlement: ent, usage: 0, limit: Infinity };

  // Check period rollover
  const now = new Date();
  const periodStart = ent.period_start ? new Date(ent.period_start) : null;
  const periodExpired = !periodStart || now.getTime() - periodStart.getTime() > PERIOD_MS;

  const usageField = USAGE_FIELDS[feature];
  const currentUsage = periodExpired ? 0 : (ent[usageField] || 0);

  if (currentUsage >= limit) {
    return { allowed: false, reason: "limit_reached", entitlement: ent, usage: currentUsage, limit };
  }

  return { allowed: true, reason: "", entitlement: ent, usage: currentUsage, limit };
}

// Atomically reserves `amount` units of a metered feature BEFORE the AI call.
// Uses a conditional updateMany (limit-aware filter + $inc) so the limit check
// and the increment happen in one atomic document update — concurrent requests
// cannot all pass the limit from a stale read. Mirrors the promo-code pattern.
// Returns { reserved, reason, entitlement, usage, limit }.
export async function reserveUsage(db: any, userId: string, feature: string, amount = 1) {
  const ent = await getOrCreateEntitlement(db, userId);
  const plan = ent.plan || "free";
  const limits = PLAN_LIMITS[plan] || PLAN_LIMITS.free;

  // Plus-only feature gate (hard gate by plan, not usage)
  if (PLUS_ONLY_FEATURES.includes(feature) && plan === "free") {
    return { reserved: false, reason: "upgrade_required", entitlement: ent, usage: 0, limit: 0 };
  }

  const limit = limits[feature];
  if (limit === undefined || limit === Infinity) {
    return { reserved: true, reason: "", entitlement: ent, usage: 0, limit: Infinity };
  }

  const now = new Date();
  const periodStart = ent.period_start ? new Date(ent.period_start) : null;
  const periodExpired = !periodStart || now.getTime() - periodStart.getTime() > PERIOD_MS;
  const usageField = USAGE_FIELDS[feature];

  // If the billing period rolled over, atomically reset all counters. Only one
  // concurrent request succeeds (conditional on the stale period_start); others
  // see the fresh values and skip the reset.
  if (periodExpired) {
    try {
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
    } catch (e) {
      // non-fatal — the increment below still enforces the limit
    }
  }

  // Atomically reserve `amount` units. The filter ensures current usage + amount
  // does not exceed the limit; $inc applies the increment atomically. MongoDB
  // serializes per-document updates, so each successful claim reflects an
  // increment that was genuinely within the limit at apply time.
  let claim;
  try {
    claim = await db.entities.Entitlement.updateMany(
      { id: ent.id, [usageField]: { $lte: limit - amount } },
      { $inc: { [usageField]: amount } }
    );
  } catch (e) {
    return { reserved: false, reason: "limit_reached", entitlement: ent, usage: 0, limit };
  }

  if (!claim || !claim.updated || claim.updated === 0) {
    return { reserved: false, reason: "limit_reached", entitlement: ent, usage: 0, limit };
  }

  return { reserved: true, reason: "", entitlement: ent, usage: 0, limit };
}

// Records usage after a successful AI operation. Atomic — uses $inc via
// updateMany to prevent lost updates under concurrent requests. Handles period
// rollover with a conditional reset. Prefer reserveUsage for metered features
// that must enforce limits before the AI call.
export async function recordUsage(db: any, ent: any, feature: string, amount = 1) {
  const now = new Date();
  const periodStart = ent.period_start ? new Date(ent.period_start) : null;
  const periodExpired = !periodStart || now.getTime() - periodStart.getTime() > PERIOD_MS;
  const usageField = USAGE_FIELDS[feature];

  if (periodExpired) {
    try {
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
    } catch (e) {
      // non-fatal
    }
  }

  await db.entities.Entitlement.updateMany(
    { id: ent.id },
    { $inc: { [usageField]: amount } }
  );
}