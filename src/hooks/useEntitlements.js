import { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { PLAN_LIMITS, PLUS_ONLY_FEATURES } from "@/lib/entitlements";

const FREE_FALLBACK = {
  plan: "free",
  subscription_status: "none",
  usage_ask_atara: 0,
  usage_voice_seconds: 0,
  usage_photo_doc: 0,
  usage_weekly_review: 0,
  usage_smart_search: 0,
  period_start: null,
};

// One place every feature asks "am I allowed?" and "how much have I used?".
// Reads the user's Entitlement row (RLS: user reads own), exposes plan/usage/canUse/remaining,
// and trackUsage to increment a metered counter through the backend (tamper-resistant).
export function useEntitlements() {
  const [entitlement, setEntitlement] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const user = await base44.auth.me();
      if (!user) {
        setEntitlement(null);
        return;
      }
      const rows = await base44.entities.Entitlement.filter({ user_id: user.id });
      setEntitlement(rows?.[0] || { ...FREE_FALLBACK });
    } catch (e) {
      setEntitlement(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const plan = entitlement?.plan || "free";
  const isPlus = plan === "plus";
  const isPremium = plan === "premium";
  const isPaid = isPlus || isPremium;
  const limits = PLAN_LIMITS[plan] || PLAN_LIMITS.free;
  const usage = {
    ask_atara: entitlement?.usage_ask_atara || 0,
    voice_seconds: entitlement?.usage_voice_seconds || 0,
    photo_doc: entitlement?.usage_photo_doc || 0,
    weekly_review: entitlement?.usage_weekly_review || 0,
    smart_search: entitlement?.usage_smart_search || 0,
  };

  const canUse = useCallback(
    (feature) => {
      if (PLUS_ONLY_FEATURES.includes(feature)) return isPaid;
      const limit = limits[feature];
      if (limit === undefined) return true;
      if (limit === Infinity) return true;
      return (usage[feature] || 0) < limit;
    },
    [isPaid, limits, usage]
  );

  const remaining = useCallback(
    (feature) => {
      const limit = limits[feature];
      if (limit === Infinity || limit === undefined) return Infinity;
      return Math.max(0, limit - (usage[feature] || 0));
    },
    [limits, usage]
  );

  const trackUsage = useCallback(
    async (feature, amount = 1) => {
      try {
        const res = await base44.functions.invoke("trackUsage", { feature, amount });
        await load();
        return res?.data || res;
      } catch (e) {
        return null;
      }
    },
    [load]
  );

  return {
    entitlement,
    plan,
    isPlus,
    isPremium,
    isPaid,
    loading,
    usage,
    limits,
    canUse,
    remaining,
    trackUsage,
    reload: load,
  };
}