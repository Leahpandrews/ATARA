import { useState, useEffect } from "react";
import { Loader2, Link2, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import PermissionConsentModal from "@/components/integrations/PermissionConsentModal";
import { getConnectorPermission } from "@/lib/connectorPermissions";

/**
 * Reusable OAuth connect button for an app-user connector.
 * Shows a permission screen first, opens the Google consent popup, polls for close,
 * then marks connected.
 */
export default function ConnectButton({ connectorId, label = "Connect", className = "", initialConnected = false }) {
  const [busy, setBusy] = useState(false);
  const [connected, setConnected] = useState(initialConnected);

  useEffect(() => {
    setConnected(initialConnected);
  }, [initialConnected]);
  const [showConsent, setShowConsent] = useState(false);
  const permission = getConnectorPermission(connectorId);

  const runConnect = async () => {
    if (connected || busy) return;
    setBusy(true);
    try {
      const url = await base44.connectors.connectAppUser(connectorId);
      const popup = window.open(url, "_blank");
      const timer = setInterval(() => {
        if (!popup || popup.closed) {
          clearInterval(timer);
          setBusy(false);
          setConnected(true);
        }
      }, 500);
    } catch (e) {
      setBusy(false);
    }
  };

  const handleClick = () => {
    if (connected || busy) return;
    if (permission) setShowConsent(true);
    else runConnect();
  };

  const handleAllow = () => {
    setShowConsent(false);
    runConnect();
  };

  if (connected) {
    return (
      <span className={`inline-flex items-center gap-1 text-sm font-medium text-primary ${className}`}>
        <CheckCircle2 className="w-3.5 h-3.5" /> Connected
      </span>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        className={`px-4 h-11 rounded-full text-sm font-medium bg-primary text-primary-foreground inline-flex items-center gap-1.5 disabled:opacity-60 ${className}`}
      >
        {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Link2 className="w-3.5 h-3.5" />}
        {busy ? "Connecting…" : label}
      </button>
      {showConsent && permission && (
        <PermissionConsentModal
          connectorId={connectorId}
          onAllow={handleAllow}
          onClose={() => setShowConsent(false)}
        />
      )}
    </>
  );
}