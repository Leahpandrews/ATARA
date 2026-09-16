import { useMemo } from "react";
import { Link } from "react-router-dom";
import BackButton from "@/components/BackButton";
import { Sparkles, Mic, Camera, ClipboardCheck, Search, ChevronRight, Infinity as InfinityIcon } from "lucide-react";
import { useEntitlements } from "@/hooks/useEntitlements";
import { PLAN_LIMITS, FEATURE_LABELS, METERED_FEATURES } from "@/lib/entitlements";

const FEATURE_ICONS = {
  ask_atara: Sparkles,
  voice_seconds: Mic,
  photo_doc: Camera,
  weekly_review: ClipboardCheck,
  smart_search: Search,
};

const FEATURE_BLURBS = {
  ask_atara: "Questions answered by ATARA's AI",
  voice_seconds: "Transcribed voice capture time",
  photo_doc: "Photos & files analyzed by AI",
  weekly_review: "AI-generated weekly summaries",
  smart_search: "AI-powered semantic search",
};

function formatVoice(seconds) {
  if (seconds >= 3600) {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.round((seconds % 3600) / 60);
    return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
  }
  const mins = Math.round(seconds / 60);
  return `${mins}m`;
}

function formatValue(feature, value) {
  if (value === Infinity) return "Unlimited";
  if (feature === "voice_seconds") return formatVoice(value);
  return String(value);
}

function UsageBar({ used, limit }) {
  const pct = limit === Infinity ? 0 : Math.min(100, (used / limit) * 100);
  const barColor = pct >= 90 ? "bg-destructive" : pct >= 70 ? "bg-accent" : "bg-primary";
  return (
    <div className="h-2 rounded-full bg-muted overflow-hidden">
      <div className={`h-full rounded-full ${barColor} transition-all duration-500`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function UsageCard({ feature, used, limit }) {
  const icon = FEATURE_ICONS[feature];
  const label = FEATURE_LABELS[feature];
  const blurb = FEATURE_BLURBS[feature];
  const remaining = limit === Infinity ? Infinity : Math.max(0, limit - used);
  const isUnlimited = limit === Infinity;
  const isGated = limit === 0;

  return (
    <div className="p-4 rounded-3xl bg-card border border-border/30 shadow-sm">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
          {isUnlimited ? <InfinityIcon className="w-5 h-5 text-primary" /> : <icon className="w-5 h-5 text-primary" />}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm text-foreground">{label}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{blurb}</p>
        </div>
      </div>
      {isGated ? (
        <div className="py-2">
          <p className="text-sm text-muted-foreground">Available on Plus & Premium plans</p>
        </div>
      ) : isUnlimited ? (
        <div className="py-1">
          <p className="text-sm font-medium text-foreground">
            {formatValue(feature, used)} used <span className="text-muted-foreground font-normal">· Unlimited</span>
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <UsageBar used={used} limit={limit} />
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground">
              {formatValue(feature, used)} <span className="text-muted-foreground font-normal">/ {formatValue(feature, limit)}</span>
            </span>
            <span className={remaining === 0 ? "text-destructive font-medium" : "text-muted-foreground"}>
              {remaining === 0 ? "Limit reached" : `${formatValue(feature, remaining)} left`}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Usage() {
  const { entitlement, plan, usage, limits, loading, isPaid, isPremium } = useEntitlements();

  const periodInfo = useMemo(() => {
    const now = new Date();
    const periodStart = entitlement?.period_start || null;
    if (!periodStart) return null;
    const start = new Date(periodStart);
    const nextReset = new Date(start);
    nextReset.setMonth(nextReset.getMonth() + 1);
    const daysLeft = Math.max(0, Math.ceil((nextReset - now) / (1000 * 60 * 60 * 24)));
    return { start, nextReset, daysLeft };
  }, [entitlement]);

  const planLabel = plan === "premium" ? "Premium" : plan === "plus" ? "Plus" : "Free";

  if (loading) {
    return (
      <div className="min-h-screen pb-6">
        <div className="flex items-center justify-between px-5 h-14 mb-2">
          <BackButton />
          <h2 className="font-semibold text-foreground">Usage</h2>
          <div className="w-6" />
        </div>
        <div className="px-5 space-y-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-3xl bg-card border border-border/30 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-6">
      <div className="flex items-center justify-between px-5 h-14 mb-2">
        <BackButton />
        <h2 className="font-semibold text-foreground">Usage</h2>
        <div className="w-6" />
      </div>

      <div className="px-5 space-y-6">
        {/* Plan + period card */}
        <div className="p-5 rounded-3xl bg-card border border-border/30 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Current Plan</p>
              <p className="text-xl font-bold text-foreground font-heading">{planLabel}</p>
            </div>
            {!isPremium && (
              <Link
                to="/pricing"
                className="px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                {isPaid ? "Upgrade" : "Go Plus"}
              </Link>
            )}
          </div>
          {periodInfo ? (
            <div className="pt-3 border-t border-border/30">
              <p className="text-xs text-muted-foreground">
                Usage resets in <span className="font-medium text-foreground">{periodInfo.daysLeft} day{periodInfo.daysLeft === 1 ? "" : "s"}</span>
                {" · "}
                {periodInfo.nextReset.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
              </p>
            </div>
          ) : (
            <div className="pt-3 border-t border-border/30">
              <p className="text-xs text-muted-foreground">Usage resets monthly</p>
            </div>
          )}
        </div>

        {/* Usage breakdown */}
        <div>
          <h3 className="text-base font-bold text-foreground mb-3 px-1">AI Feature Usage</h3>
          <div className="space-y-3">
            {METERED_FEATURES.map((feature) => (
              <UsageCard
                key={feature}
                feature={feature}
                used={usage[feature] || 0}
                limit={limits[feature] ?? 0}
              />
            ))}
          </div>
        </div>

        {/* Upgrade nudge for free users */}
        {!isPaid && (
          <Link to="/pricing" className="block">
            <div className="p-5 rounded-3xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-primary/15 flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-foreground">Need more usage?</p>
                <p className="text-xs text-muted-foreground mt-0.5">Upgrade to Plus for 5× the AI allowance</p>
              </div>
              <ChevronRight className="w-5 h-5 text-primary shrink-0" />
            </div>
          </Link>
        )}
      </div>
    </div>
  );
}