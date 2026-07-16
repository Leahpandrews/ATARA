import { Loader2, CheckCircle2, Link2, Unlink } from "lucide-react";

export default function IntegrationCard({
  icon: Icon,
  name,
  description,
  connected,
  busy,
  onConnect,
  onDisconnect,
  children,
}) {
  return (
    <div className="p-5 rounded-3xl bg-card border border-border/30 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-foreground">{name}</p>
            {connected && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-primary">
                <CheckCircle2 className="w-3.5 h-3.5" /> Connected
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{description}</p>
        </div>
        <div className="shrink-0">
          {connected ? (
            <button
              type="button"
              onClick={onDisconnect}
              disabled={busy}
              className="px-3 h-9 rounded-full text-xs font-medium text-muted-foreground border border-border/40 hover:bg-muted/40 flex items-center gap-1.5 disabled:opacity-60"
            >
              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Unlink className="w-3.5 h-3.5" />}
              Disconnect
            </button>
          ) : (
            <button
              type="button"
              onClick={onConnect}
              disabled={busy}
              className="px-4 h-9 rounded-full text-xs font-medium bg-primary text-primary-foreground flex items-center gap-1.5 disabled:opacity-60"
            >
              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Link2 className="w-3.5 h-3.5" />}
              Connect
            </button>
          )}
        </div>
      </div>
      {connected && children && (
        <div className="mt-3 pt-3 border-t border-border/20">{children}</div>
      )}
    </div>
  );
}