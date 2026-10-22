import { useNavigate } from "react-router-dom";
import { Sparkles, X } from "lucide-react";
import { FEATURE_LABELS } from "@/lib/entitlements";
import { useEntitlements } from "@/hooks/useEntitlements";
import isNativeApp from "@/lib/isNativeApp";
import { isIOSExternalUpgradeEnabled } from "@/lib/nativePlatform";

// Modal shown when a free user hits a metered limit or tries a Plus-only feature.
// Routes them to the pricing page to upgrade.
export default function UpgradeSheet({ open, onClose, feature }) {
  const navigate = useNavigate();
  const { isPlus } = useEntitlements();
  const native = isNativeApp();
  const iosExternal = isIOSExternalUpgradeEnabled();
  if (!open) return null;
  const label = FEATURE_LABELS[feature] || "this feature";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-foreground/40 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm rounded-3xl bg-card border border-border/40 shadow-xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="w-12 h-12 rounded-2xl bg-primary/15 flex items-center justify-center mb-4">
          <Sparkles className="w-6 h-6 text-primary" />
        </div>
        <h3 className="text-lg font-bold text-foreground">
          {isPlus
            ? "You've reached your Plus limit"
            : feature === "smart_search"
            ? "Smart Search is a paid feature"
            : "You've reached your free limit"}
        </h3>
        <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
          {native
            ? isPlus
              ? `You've reached your monthly ${label} allowance on ATARA Plus.`
              : `Your free plan includes a monthly allowance for ${label}. ATARA Plus and Premium include higher allowances.`
            : isPlus
            ? `Your Plus plan includes a monthly allowance for ${label}. Upgrade to ATARA Premium for unlimited use.`
            : `Your free plan includes a monthly allowance for ${label}. Upgrade to ATARA Plus or Premium for more.`}
        </p>
        {(!native || iosExternal) && (
          <button
            onClick={() => {
              onClose();
              navigate("/pricing");
            }}
            className="w-full h-12 rounded-full bg-primary text-primary-foreground font-medium text-sm mt-5"
          >
            {isPlus ? "Upgrade to ATARA Premium" : "See plans & upgrade"}
          </button>
        )}
        <button
          onClick={onClose}
          className="w-full h-11 rounded-full text-sm text-muted-foreground mt-2"
        >
          Maybe later
        </button>
      </div>
    </div>
  );
}