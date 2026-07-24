import { Link } from "react-router-dom";
import { X, Shield, Check } from "lucide-react";
import { getConnectorPermission } from "@/lib/connectorPermissions";

export default function PermissionConsentModal({ connectorId, onAllow, onClose }) {
  const p = getConnectorPermission(connectorId);
  if (!p) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center px-4" onClick={onClose}>
      <div
        className="bg-card w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-foreground">Connect {p.service}</h3>
          <button onClick={onClose} className="w-9 h-9 flex items-center justify-center">
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>

        <div className="flex items-start gap-2 mb-4">
          <Shield className="w-4 h-4 text-primary mt-0.5 shrink-0" />
          <p className="text-sm text-foreground/80">{p.blurb}</p>
        </div>

        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">What ATARA will access</p>
        <ul className="space-y-1.5 mb-4">
          {p.capabilities.map((c, i) => (
            <li key={i} className="flex gap-2 text-sm text-foreground/80">
              <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <span>{c}</span>
            </li>
          ))}
        </ul>

        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">Why ATARA needs it</p>
        <p className="text-sm text-foreground/80 mb-4">{p.why}</p>

        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">Disconnect anytime</p>
        <p className="text-sm text-foreground/80 mb-4">{p.disconnect}</p>

        <div className="text-xs text-muted-foreground mb-5">
          See our <Link to="/privacy" className="text-primary underline">Privacy Policy</Link> and{" "}
          <Link to="/help" className="text-primary underline">Help</Link> for full details.
        </div>

        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 h-12 rounded-full border border-border/40 text-foreground font-semibold">Cancel</button>
          <button onClick={onAllow} className="flex-[2] h-12 rounded-full bg-primary text-primary-foreground font-semibold">Allow</button>
        </div>
      </div>
    </div>
  );
}