import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import BackButton from "@/components/BackButton";
import { motion } from "framer-motion";
import { ArrowLeft, Sparkles, RefreshCw, Lightbulb, CheckCircle, Heart, Link2, Activity, TrendingUp } from "lucide-react";
import { weeklyReview } from "@/functions/weeklyReview";
import ReadAloudButton from "@/components/ReadAloudButton";
import { useEntitlements } from "@/hooks/useEntitlements";
import UpgradeSheet from "@/components/UpgradeSheet";

const brainMeta = {
  THINK: { icon: Lightbulb, label: "Think", color: "text-[#8A939F]", bg: "bg-[#8A939F]/20" },
  DO: { icon: CheckCircle, label: "Do", color: "text-[#747343]", bg: "bg-[#747343]/20" },
  REMEMBER: { icon: Heart, label: "Remember", color: "text-[#D7895A]", bg: "bg-[#D7895A]/20" },
  TRACK: { icon: Activity, label: "Track", color: "text-[#E4B762]", bg: "bg-[#E4B762]/20" },
};
const brainOrder = ["THINK", "DO", "REMEMBER", "TRACK"];

export default function WeeklyReview() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [blocked, setBlocked] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const { canUse, trackUsage, loading: entLoading } = useEntitlements();

  const generate = async () => {
    if (!canUse("weekly_review")) {
      setBlocked(true);
      setLoading(false);
      return;
    }
    setBlocked(false);
    setLoading(true);
    setError(null);
    try {
      const res = await weeklyReview({});
      const result = res.data || res;
      if (result.error) throw new Error(result.error);
      setData(result);
      trackUsage("weekly_review");
    } catch (e) {
      const msg = (e.message || "").toLowerCase();
      if (msg.includes("unauthorized") || msg.includes("401")) {
        window.location.href = "/login";
        return;
      }
      setError(e.message || "Something went wrong");
    }
    setLoading(false);
  };

  useEffect(() => {
    if (entLoading) return;
    generate();
  }, [entLoading]);

  if (blocked) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex items-center justify-between px-5 h-14">
          <BackButton />
          <h2 className="font-semibold text-foreground">Weekly Review</h2>
          <div className="w-6" />
        </div>
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center mb-5">
            <Sparkles className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-lg font-bold text-foreground">You've used your free Weekly Review</h3>
          <p className="text-sm text-muted-foreground mt-2 max-w-xs">
            Your free plan includes one AI Weekly Review per month. Upgrade to ATARA Plus for
            unlimited full reviews with patterns and recommendations.
          </p>
          <Link
            to="/pricing"
            className="mt-6 px-6 h-11 rounded-full bg-primary text-primary-foreground font-medium text-sm flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" /> Upgrade to ATARA Plus
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex items-center justify-between px-5 h-14">
          <BackButton />
          <h2 className="font-semibold text-foreground">Weekly Review</h2>
          <div className="w-6" />
        </div>
        <div className="flex-1 flex flex-col items-center justify-center px-6">
          <video
            src="https://media.base44.com/videos/public/6a3ff10ead88517a2b22c5c8/0ce0fe2e1_Fireflycreateananimatevideoclipofthisimageofapebbledroppingintowatercausingchaoticr.mp4"
            autoPlay
            loop
            muted
            playsInline
            className="w-full max-w-xs h-64 object-contain mb-2 rounded-2xl"
          />
          <h3 className="text-lg font-bold text-foreground text-center">Settling your week into place...</h3>
          <p className="text-sm text-muted-foreground text-center mt-2 max-w-xs">
            Finding patterns and connections across your captures.
          </p>
          <div className="w-32 mt-6">
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
              <motion.div
                animate={{ width: ["0%", "70%", "40%", "90%", "60%"] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="h-full bg-primary rounded-full"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex items-center justify-between px-5 h-14">
          <BackButton />
          <h2 className="font-semibold text-foreground">Weekly Review</h2>
          <div className="w-6" />
        </div>
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <p className="text-sm text-muted-foreground mb-4">{error}</p>
          <button
            onClick={generate}
            className="px-6 h-11 rounded-full bg-primary text-primary-foreground font-medium text-sm flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" /> Try Again
          </button>
        </div>
      </div>
    );
  }

  if (data && !data.hasData) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex items-center justify-between px-5 h-14">
          <BackButton />
          <h2 className="font-semibold text-foreground">Weekly Review</h2>
          <div className="w-6" />
        </div>
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <div className="w-16 h-16 rounded-3xl bg-muted/50 flex items-center justify-center mb-5">
            <Sparkles className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-bold text-foreground">Nothing to review yet</h3>
          <p className="text-sm text-muted-foreground mt-2 max-w-xs">
            Capture some thoughts this week and come back for your AI-powered review.
          </p>
          <Link
            to="/capture"
            className="mt-6 px-6 h-11 rounded-full bg-primary text-primary-foreground font-medium text-sm flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" /> Capture a Thought
          </Link>
        </div>
      </div>
    );
  }

  const review = data?.review;
  const reviewText = review
    ? [
        review.headline,
        ...(review.patterns || []),
        review.connect_insight,
        ...(review.suggestions || []),
      ].filter(Boolean).join(" ")
    : "";

  return (
    <div className="min-h-screen pb-8">
      <div className="flex items-center justify-between px-5 h-14">
        <BackButton />
        <h2 className="font-semibold text-foreground">Weekly Review</h2>
        <button onClick={generate} className="text-primary">
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      {review && (
        <div className="px-5 space-y-6">
          {/* Headline */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 rounded-3xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20"
          >
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-xs font-semibold text-primary uppercase tracking-wide">This Week</span>
              <ReadAloudButton
                text={reviewText}
                className="ml-auto px-2.5 py-1.5 rounded-full text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20"
                label="Read aloud"
              />
            </div>
            <h1 className="text-xl font-bold text-foreground leading-snug">{review.headline}</h1>
          </motion.div>

          {/* Stats */}
          <div>
            <h3 className="text-sm font-bold text-foreground mb-2 px-1">Your thoughts settled</h3>
            <div className="grid grid-cols-4 gap-2">
              {brainOrder.map((type) => {
                const meta = brainMeta[type];
                const Icon = meta.icon;
                const count = review.stats?.[type] || 0;
                return (
                  <div key={type} className={`p-3 rounded-2xl ${meta.bg} flex flex-col items-center gap-1.5`}>
                    <Icon className={`w-5 h-5 ${meta.color}`} />
                    <span className="text-lg font-bold text-foreground">{count}</span>
                    <span className="text-[10px] font-medium text-muted-foreground">{meta.label}</span>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground mt-2 px-1">
              {review.stats?.total || 0} total captures this week
            </p>
          </div>

          {/* Patterns */}
          {review.patterns?.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-foreground mb-2 px-1 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-primary" /> Patterns We Noticed
              </h3>
              <div className="space-y-2">
                {review.patterns.map((pattern, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="p-4 rounded-2xl bg-card border border-border/30"
                  >
                    <p className="text-sm text-foreground leading-relaxed">{pattern}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* CONNECT Insight */}
          {review.connect_insight && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-5 rounded-3xl bg-gradient-to-br from-[#E4B762]/20 to-primary/5 border border-[#E4B762]/20"
            >
              <div className="flex items-center gap-2 mb-2">
                <Link2 className="w-4 h-4 text-[#E4B762]" />
                <span className="text-xs font-semibold text-[#E4B762] uppercase tracking-wide">Connect Insight</span>
              </div>
              <p className="text-sm text-foreground leading-relaxed">{review.connect_insight}</p>
            </motion.div>
          )}

          {/* Suggestions */}
          {review.suggestions?.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-foreground mb-2 px-1">Suggestions for next week</h3>
              <div className="space-y-2">
                {review.suggestions.map((suggestion, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-start gap-3 p-4 rounded-2xl bg-primary/5 border border-primary/15"
                  >
                    <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <CheckCircle className="w-4 h-4 text-primary" />
                    </div>
                    <p className="text-sm text-foreground leading-relaxed">{suggestion}</p>
                  </motion.div>
                ))}
                <div className="p-4 rounded-2xl bg-primary/5 border border-primary/15 mt-2">
                  <p className="text-sm text-foreground leading-relaxed">
                    Would you like me to add a list, reminder or thought around any of these suggestions?
                  </p>
                  <Link to="/capture" className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary">
                    Capture a thought →
                  </Link>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={generate}
            className="w-full h-12 rounded-full bg-card border border-border/30 text-sm font-medium text-foreground flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4 text-muted-foreground" /> Refresh Review
          </button>
        </div>
      )}
      <UpgradeSheet open={upgradeOpen} onClose={() => setUpgradeOpen(false)} feature="weekly_review" />
    </div>
  );
}