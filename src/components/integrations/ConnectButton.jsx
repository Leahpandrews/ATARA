import { useState } from "react";
import { Loader2, Link2, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

/**
 * Reusable OAuth connect button for an app-user connector.
 * Opens the Google consent popup, polls for close, then marks connected.
 */
export default function ConnectButton({ connectorId, label = "Connect", className = "" }) {
  const [busy, setBusy] = useState(false);
  const [connected, setConnected] = useState(false);

  const handle = async () => {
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

  if (connected) {
    return (
      <span className={`inline-flex items-center gap-1 text-xs font-medium text-primary ${className}`}>
        <CheckCircle2 className="w-3.5 h-3.5" /> Connected
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={handle}
      disabled={busy}
      className={`px-4 h-9 rounded-full text-xs font-medium bg-primary text-primary-foreground inline-flex items-center gap-1.5 disabled:opacity-60 ${className}`}
    >
      {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Link2 className="w-3.5 h-3.5" />}
      {busy ? "Connecting…" : label}
    </button>
  );
}