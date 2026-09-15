import { useState } from "react";
import BackButton from "@/components/BackButton";
import { useEntitlements } from "@/hooks/useEntitlements";
import { useToast } from "@/components/ui/use-toast";
import { base44 } from "@/api/base44Client";
import { Check, Sparkles, Loader2 } from "lucide-react";

const COMPARISON = [
  { feature: "Thought captures", free: "Unlimited", plus: "Unlimited" },
  { feature: "Thoughts auto-organized into Think, Do, Remember, Track", free: "Included", plus: "Included" },
  { feature: "Custom folders", free: "Standard folders only", plus: "Create, edit & remove" },
  { feature: "Quick Check", free: "Included", plus: "Included" },
  { feature: "Search", free: "Standard keyword / filter", plus: "Smart Search + AI synthesis" },
  { feature: "Reminders", free: "Basic reminders", plus: "Recurring, advanced & location-based*" },
  { feature: "Today's Focus", free: "Basic", plus: "Personalized AI-generated focus" },
  { feature: "Weekly Review", free: "Basic summary (1/mo)", plus: "Full AI review, patterns & recommendations" },
  { feature: "Ask ATARA", free: "40 / month", plus: "Generous monthly allowance" },
  { feature: "Voice capture", free: "30 min / month", plus: "Generous fair-use allowance" },
  { feature: "Photos & files", free: "5 / month", plus: "Larger allowance" },
  { feature: "Integrations", free: "One basic connection", plus: "Multiple integrations & automation" },
  { feature: "Export & History", free: "Included", plus: "Included" },
  { feature: "Themes & customization", free: "Basic", plus: "Premium customization" },
  { feature: "Support", free: "Standard", plus: "Priority" },
];

export default function Pricing() {
  const { isPlus, loading } = useEntitlements();
  const { toast } = useToast();
  const [checkingOut, setCheckingOut] = useState(null);

  const subscribe = async (productId) => {
    setCheckingOut(productId);
    try {
      const res = await base44.functions.invoke("create-checkout", { productId });
      const redirectUrl = res?.data?.redirectUrl;
      if (!redirectUrl) throw new Error("No checkout URL returned");
      window.location.href = redirectUrl;
    } catch (e) {
      toast({ description: "Couldn't start checkout. Please try again." });
      setCheckingOut(null);
    }
  };

  return (
    <div className="min-h-screen pb-10">
      <div className="flex items-center justify-between px-5 h-14 mb-2">
        <BackButton />
        <h2 className="font-semibold text-foreground">Plans</h2>
        <div className="w-6" />
      </div>

      <div className="px-5 space-y-6">
        <div className="text-center pt-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" /> ATARA Plus
          </div>
          <h1 className="text-2xl font-bold text-foreground">Fall in love, then go unlimited</h1>
          <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto leading-relaxed">
            Free forever for everyday thinking. Upgrade for unlimited AI, voice, and the full
            review experience.
          </p>
        </div>

        {/* Plan cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Free */}
          <div className="rounded-3xl bg-card border border-border/30 p-5 flex flex-col">
            <h3 className="text-base font-bold text-foreground">ATARA Free</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Free forever</p>
            <div className="mt-3 mb-4">
              <span className="text-3xl font-bold text-foreground">$0</span>
              <span className="text-sm text-muted-foreground">/month</span>
            </div>
            <div className="flex-1 space-y-2 text-sm">
              <Row text="Unlimited thought captures" />
              <Row text="Auto-organized into Think, Do, Remember, Track" />
              <Row text="Standard folders (no editing)" />
              <Row text="40 Ask ATARA / month" />
              <Row text="30 min voice / month" />
              <Row text="Standard search" />
            </div>
            <div className="mt-5">
              <div className="w-full h-11 rounded-full border border-border/40 text-sm font-medium text-muted-foreground flex items-center justify-center">
                {isPlus ? "Your previous plan" : "Your current plan"}
              </div>
            </div>
          </div>

          {/* Plus */}
          <div className="rounded-3xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/30 p-5 flex flex-col relative">
            <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-wide">
              Recommended
            </div>
            <h3 className="text-base font-bold text-foreground">ATARA Plus</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Everything, unlocked</p>
            <div className="mt-3 mb-4">
              <span className="text-3xl font-bold text-foreground">$7.99</span>
              <span className="text-sm text-muted-foreground">/month</span>
              <span className="text-xs text-muted-foreground ml-2">$69.99/year</span>
            </div>
            <div className="flex-1 space-y-2 text-sm">
              <Row text="Everything in Free" />
              <Row text="Custom folders — create, edit & remove" />
              <Row text="Unlimited Ask ATARA" />
              <Row text="Generous voice allowance" />
              <Row text="Smart Search + AI synthesis" />
              <Row text="Full AI Weekly & Today reviews" />
            </div>
            <div className="mt-5 space-y-2">
              {isPlus ? (
                <div className="w-full h-11 rounded-full bg-primary/15 text-primary text-sm font-semibold flex items-center justify-center gap-1.5">
                  <Check className="w-4 h-4" /> You're on ATARA Plus
                </div>
              ) : (
                <>
                  <button
                    onClick={() => subscribe("plus_monthly")}
                    disabled={!!checkingOut}
                    className="w-full h-11 rounded-full bg-primary text-primary-foreground font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {checkingOut === "plus_monthly" ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>Subscribe — $7.99/month</>
                    )}
                  </button>
                  <button
                    onClick={() => subscribe("plus_yearly")}
                    disabled={!!checkingOut}
                    className="w-full h-11 rounded-full bg-card border border-border/40 text-foreground font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {checkingOut === "plus_yearly" ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>Best value — $69.99/year</>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Full comparison */}
        <div className="rounded-3xl bg-card border border-border/30 overflow-hidden">
          <div className="grid grid-cols-3 px-4 py-3 border-b border-border/30 bg-muted/30">
            <div className="text-xs font-semibold text-muted-foreground">Feature</div>
            <div className="text-xs font-semibold text-foreground text-center">Free</div>
            <div className="text-xs font-semibold text-primary text-center">Plus</div>
          </div>
          {COMPARISON.map((row, i) => (
            <div
              key={row.feature}
              className={`grid grid-cols-3 px-4 py-3 text-xs ${
                i % 2 === 1 ? "bg-muted/15" : ""
              } border-b border-border/15 last:border-0`}
            >
              <div className="text-foreground font-medium">{row.feature}</div>
              <div className="text-muted-foreground text-center">{row.free}</div>
              <div className="text-foreground text-center font-medium">{row.plus}</div>
            </div>
          ))}
        </div>

        <div className="space-y-2 text-[11px] text-muted-foreground/70 px-1 leading-relaxed">
          <p>
            *Location-based reminders require the native app and OS permissions — coming soon.
            Allowances are monthly and reset each cycle. Cancel anytime.
          </p>
          <p>
            †Plus features described as a "generous" or "larger" allowance (Ask ATARA, voice
            capture, photos &amp; files) are fair-use limits set well above what a typical daily
            user needs. They exist to keep the service fast and sustainable for everyone rather
            than as tight caps — if you ever find yourself bumping into one, reach out and we'll
            take care of you.
          </p>
        </div>
      </div>
    </div>
  );
}

function Row({ text }) {
  return (
    <div className="flex items-start gap-2">
      <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
      <span className="text-foreground leading-snug">{text}</span>
    </div>
  );
}