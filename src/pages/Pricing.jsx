import { useState } from "react";
import BackButton from "@/components/BackButton";
import { useEntitlements } from "@/hooks/useEntitlements";
import { useToast } from "@/components/ui/use-toast";
import { base44 } from "@/api/base44Client";
import isNativeApp from "@/lib/isNativeApp";
import { isIOSExternalUpgradeEnabled, openInBrowser } from "@/lib/nativePlatform";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Check, Sparkles, Loader2, XCircle } from "lucide-react";

const COMPARISON = [
  { feature: "Thought captures", free: "Unlimited", plus: "Unlimited", premium: "Unlimited" },
  { feature: "Auto-organized into Think, Do, Remember, Track", free: "Included", plus: "Included", premium: "Included" },
  { feature: "Custom folders", free: "Standard only", plus: "Create, edit & remove", premium: "Create, edit & remove" },
  { feature: "Ask ATARA", free: "40 / month", plus: "200 / month", premium: "Unlimited" },
  { feature: "Voice capture", free: "30 min / month", plus: "2 hours / month", premium: "Unlimited" },
  { feature: "Photos & files", free: "5 / month", plus: "50 / month", premium: "Unlimited" },
  { feature: "Smart Search + AI synthesis", free: "—", plus: "Included", premium: "Included" },
  { feature: "Weekly Review", free: "1 / month", plus: "4 / month (weekly)", premium: "Unlimited" },
  { feature: "Today's Focus AI", free: "—", plus: "Included", premium: "Included" },
  { feature: "Reminders", free: "Basic", plus: "Recurring & advanced", premium: "Recurring & advanced" },
  { feature: "Integrations", free: "One basic", plus: "Multiple", premium: "Multiple" },
  { feature: "Themes", free: "Basic", plus: "Premium", premium: "Premium" },
  { feature: "Support", free: "Standard", plus: "Priority", premium: "Priority" },
];

export default function Pricing() {
  const { entitlement, isPlus, isPremium, isPaid, reload } = useEntitlements();
  const { toast } = useToast();
  const native = isNativeApp();
  const iosExternal = isIOSExternalUpgradeEnabled();
  const [checkingOut, setCheckingOut] = useState(null);
  const [canceling, setCanceling] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [redeeming, setRedeeming] = useState(false);

  const subStatus = entitlement?.subscription_status || "none";
  const alreadyCanceled = subStatus === "canceled";

  const cancelSubscription = async () => {
    setCanceling(true);
    try {
      const res = await base44.functions.invoke("cancel-subscription", {});
      if (res?.data?.error) throw new Error(res.data.error);
      await reload();
      toast({
        description: alreadyCanceled
          ? "Subscription canceled. You'll keep access until your current cycle ends."
          : "Auto-renewal turned off. You'll keep access until your current cycle ends.",
      });
    } catch (e) {
      toast({ description: "Couldn't cancel subscription. Please try again." });
    }
    setCanceling(false);
  };

  const subscribe = async (productId) => {
    setCheckingOut(productId);
    try {
      const res = await base44.functions.invoke("create-checkout", { productId });
      const redirectUrl = res?.data?.redirectUrl;
      if (!redirectUrl) throw new Error("No checkout URL returned");
      if (iosExternal) {
        // U.S. iOS: the purchase must complete outside the app, in the device browser.
        openInBrowser(redirectUrl);
        setCheckingOut(null);
      } else {
        window.location.href = redirectUrl;
      }
    } catch (e) {
      toast({ description: "Couldn't start checkout. Please try again." });
      setCheckingOut(null);
    }
  };

  const redeemCode = async () => {
    const code = promoCode.trim();
    if (!code) return;
    setRedeeming(true);
    try {
      const res = await base44.functions.invoke("redeem-promo-code", { code });
      const data = res?.data || res;
      if (data?.redirectUrl) {
        window.location.href = data.redirectUrl;
        return;
      }
      if (data?.granted) {
        await reload();
        toast({
          description: `Welcome to ATARA ${data.plan === "premium" ? "Premium" : "Plus"}! Your access is active.`,
        });
        setPromoCode("");
      } else {
        throw new Error("No grant");
      }
    } catch (e) {
      toast({ description: "That code couldn't be redeemed. Check it and try again." });
    }
    setRedeeming(false);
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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" /> ATARA Plans
          </div>
          <h1 className="text-2xl font-bold text-foreground">Start free, upgrade when you're ready</h1>
          <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto leading-relaxed">
            Free forever for everyday thinking. Plus gives you generous AI allowances. Premium
            makes it all unlimited.
          </p>
        </div>

        {native && (
          <div className="rounded-2xl bg-primary/10 border border-primary/30 p-4 flex gap-3 items-start">
            <Sparkles className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div className="text-sm text-foreground leading-relaxed">
              <p className="font-semibold">ATARA Plus &amp; Premium</p>
              <p className="text-muted-foreground mt-1">
                Higher AI allowances and unlimited features are available with ATARA Plus and
                Premium plans. If you already subscribe, your access carries over automatically.
              </p>
            </div>
          </div>
        )}

        {/* Plan cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {/* Free */}
          <div className="rounded-3xl bg-card border border-border/30 p-5 flex flex-col min-w-0">
            <h3 className="text-base font-bold text-foreground">ATARA Free</h3>
            <p className="text-sm text-muted-foreground mt-0.5">Free forever</p>
            <div className="mt-3 mb-4 flex flex-wrap items-baseline gap-x-1.5">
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
                {!isPlus && !isPremium ? "Your current plan" : "Your previous plan"}
              </div>
            </div>
          </div>

          {/* Plus */}
          <div className="rounded-3xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/30 p-5 flex flex-col relative min-w-0">
            <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-primary text-primary-foreground text-sm font-bold uppercase tracking-wide">
              Most popular
            </div>
            <h3 className="text-base font-bold text-foreground">ATARA Plus</h3>
            <p className="text-sm text-muted-foreground mt-0.5">Generous AI allowances</p>
            <div className="mt-3 mb-4 flex flex-wrap items-baseline gap-x-1.5">
              <span className="text-3xl font-bold text-foreground">$7.99</span>
              <span className="text-sm text-muted-foreground">/month</span>
              <span className="text-sm text-muted-foreground">$69.99/year</span>
            </div>
            <div className="flex-1 space-y-2 text-sm">
              <Row text="Everything in Free" />
              <Row text="Custom folders — create, edit & remove" />
              <Row text="200 Ask ATARA / month" />
              <Row text="2 hours voice / month" />
              <Row text="50 photos & files / month" />
              <Row text="Smart Search + AI synthesis" />
              <Row text="Weekly AI reviews" />
            </div>
            <div className="mt-5 space-y-2">
              {isPlus ? (
                <div className="w-full h-11 rounded-full bg-primary/15 text-primary text-sm font-semibold flex items-center justify-center gap-1.5">
                  <Check className="w-4 h-4" /> You're on ATARA Plus
                </div>
              ) : isPremium ? (
                <div className="w-full h-11 rounded-full bg-primary/15 text-primary text-sm font-semibold flex items-center justify-center gap-1.5">
                  <Check className="w-4 h-4" /> Included in your plan
                </div>
              ) : native && !iosExternal ? (
                <div className="w-full h-11 rounded-full bg-primary/10 text-primary text-sm font-semibold flex items-center justify-center">
                  ATARA Plus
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

          {/* Premium */}
          <div className="rounded-3xl bg-gradient-to-br from-accent/15 to-primary/10 border border-accent/40 p-5 flex flex-col relative min-w-0">
            <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-accent text-accent-foreground text-sm font-bold uppercase tracking-wide">
              Unlimited
            </div>
            <h3 className="text-base font-bold text-foreground">ATARA Premium</h3>
            <p className="text-sm text-muted-foreground mt-0.5">Everything, truly unlimited</p>
            <div className="mt-3 mb-4 flex flex-wrap items-baseline gap-x-1.5">
              <span className="text-3xl font-bold text-foreground">$14.99</span>
              <span className="text-sm text-muted-foreground">/month</span>
              <span className="text-sm text-muted-foreground">$139.99/year</span>
            </div>
            <div className="flex-1 space-y-2 text-sm">
              <Row text="Everything in Plus" />
              <Row text="Unlimited Ask ATARA" />
              <Row text="Unlimited voice capture" />
              <Row text="Unlimited photos & files" />
              <Row text="Unlimited weekly reviews" />
              <Row text="Smart Search + AI synthesis" />
              <Row text="Priority support" />
            </div>
            <div className="mt-5 space-y-2">
              {isPremium ? (
                <div className="w-full h-11 rounded-full bg-accent/20 text-accent text-sm font-semibold flex items-center justify-center gap-1.5">
                  <Check className="w-4 h-4" /> You're on ATARA Premium
                </div>
              ) : native && !iosExternal ? (
                <div className="w-full h-11 rounded-full bg-accent/15 text-accent text-sm font-semibold flex items-center justify-center">
                  ATARA Premium
                </div>
              ) : isPlus ? (
                <>
                  <button
                    onClick={() => subscribe("premium_monthly")}
                    disabled={!!checkingOut}
                    className="w-full h-11 rounded-full bg-accent text-accent-foreground font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {checkingOut === "premium_monthly" ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>Upgrade — $14.99/month</>
                    )}
                  </button>
                  <button
                    onClick={() => subscribe("premium_yearly")}
                    disabled={!!checkingOut}
                    className="w-full h-11 rounded-full bg-card border border-border/40 text-foreground font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {checkingOut === "premium_yearly" ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>Best value — $139.99/year</>
                    )}
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => subscribe("premium_monthly")}
                    disabled={!!checkingOut}
                    className="w-full h-11 rounded-full bg-accent text-accent-foreground font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {checkingOut === "premium_monthly" ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>Go Premium — $14.99/month</>
                    )}
                  </button>
                  <button
                    onClick={() => subscribe("premium_yearly")}
                    disabled={!!checkingOut}
                    className="w-full h-11 rounded-full bg-card border border-border/40 text-foreground font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {checkingOut === "premium_yearly" ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>Best value — $139.99/year</>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Manage subscription — only for paid users with a real Wix subscription */}
        {isPaid && entitlement?.subscription_id && (
          <div className="rounded-3xl bg-card border border-border/30 p-5">
            <h3 className="text-base font-bold text-foreground mb-1">Manage Subscription</h3>
            {alreadyCanceled ? (
              <div className="flex items-start gap-3 mt-3">
                <div className="w-10 h-10 rounded-2xl bg-muted/50 flex items-center justify-center shrink-0">
                  <XCircle className="w-5 h-5 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">Auto-renewal is off</p>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    Your subscription is canceled. You'll keep {isPremium ? "Premium" : "Plus"} access
                    until your current billing cycle ends, then automatically move to the Free plan.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                  You're on ATARA {isPremium ? "Premium" : "Plus"}. Cancel anytime — you'll keep access
                  until the end of your current billing cycle, then move to the Free plan.
                </p>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <button
                      disabled={canceling}
                      className="mt-4 w-full h-11 rounded-full border border-destructive/30 text-destructive text-sm font-medium flex items-center justify-center gap-2 hover:bg-destructive/5 transition-colors disabled:opacity-60"
                    >
                      {canceling ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        "Cancel subscription"
                      )}
                    </button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="rounded-3xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Cancel your subscription?</AlertDialogTitle>
                      <AlertDialogDescription>
                        You'll keep {isPremium ? "Premium" : "Plus"} access until the end of your
                        current billing cycle. After that, you'll automatically move to the Free plan
                        with reduced AI allowances. You can resubscribe anytime.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="rounded-full">Keep plan</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={cancelSubscription}
                        className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Yes, cancel subscription
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </>
            )}
          </div>
        )}

        {/* Promo code redemption — hidden in native app (no purchase links) */}
        {!native && (
          <div className="rounded-3xl bg-card border border-border/30 p-5">
            <h3 className="text-base font-bold text-foreground mb-1">Have a promo code?</h3>
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
              Beta tester or launch promo? Enter your code to unlock ATARA Plus or Premium.
            </p>
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Enter code"
                className="flex-1 h-11 rounded-full border border-border/40 bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <button
                onClick={redeemCode}
                disabled={redeeming || !promoCode.trim()}
                className="h-11 px-5 rounded-full bg-primary text-primary-foreground font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {redeeming ? <Loader2 className="w-4 h-4 animate-spin" /> : "Redeem"}
              </button>
            </div>
          </div>
        )}

        {/* Full comparison — desktop grid */}
        <div className="hidden lg:block rounded-3xl bg-card border border-border/30 overflow-hidden">
          <div className="grid grid-cols-4 px-4 py-3 border-b border-border/30 bg-muted/30">
            <div className="text-sm font-semibold text-muted-foreground">Feature</div>
            <div className="text-sm font-semibold text-foreground text-center">Free</div>
            <div className="text-sm font-semibold text-primary text-center">Plus</div>
            <div className="text-sm font-semibold text-accent text-center">Premium</div>
          </div>
          {COMPARISON.map((row, i) => (
            <div
              key={row.feature}
              className={`grid grid-cols-4 px-4 py-3 text-sm ${
                i % 2 === 1 ? "bg-muted/15" : ""
              } border-b border-border/15 last:border-0`}
            >
              <div className="text-foreground font-medium">{row.feature}</div>
              <div className="text-muted-foreground text-center">{row.free}</div>
              <div className="text-foreground text-center font-medium">{row.plus}</div>
              <div className="text-foreground text-center font-semibold">{row.premium}</div>
            </div>
          ))}
        </div>

        {/* Full comparison — mobile stacked */}
        <div className="lg:hidden rounded-3xl bg-card border border-border/30 overflow-hidden">
          {COMPARISON.map((row, i) => (
            <div
              key={row.feature}
              className={`px-4 py-3 ${
                i % 2 === 1 ? "bg-muted/15" : ""
              } border-b border-border/15 last:border-0`}
            >
              <div className="text-sm font-medium text-foreground mb-2">{row.feature}</div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <div className="text-sm text-muted-foreground">Free</div>
                  <div className="text-sm text-muted-foreground">{row.free}</div>
                </div>
                <div>
                  <div className="text-sm text-primary font-semibold">Plus</div>
                  <div className="text-sm text-foreground font-medium">{row.plus}</div>
                </div>
                <div>
                  <div className="text-sm text-accent font-semibold">Premium</div>
                  <div className="text-sm text-foreground font-semibold">{row.premium}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-2 text-sm text-muted-foreground/70 px-1 leading-relaxed">
          <p>
            Allowances are monthly and reset each cycle. Cancel anytime. Prices in USD.
          </p>
          <p>
            †Plus allowances (200 Ask ATARA, 2 hours voice, 50 photos &amp; files, 4 weekly reviews
            per month) are set well above what a typical daily user needs. Premium removes those
            caps entirely for truly unlimited use.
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
      <span className="text-foreground leading-snug break-words">{text}</span>
    </div>
  );
}