import { useState, useEffect } from "react";
import { Loader2, HardDrive, Trash2, Shield, AlertCircle, CheckCircle, Cloud } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { DRIVE_CONNECTOR_ID } from "@/lib/connectorIds";
import SettingsSubHeader from "@/components/settings/SettingsSubHeader";
import SettingCard from "@/components/settings/SettingCard";
import SettingToggleRow from "@/components/settings/SettingToggleRow";

const DAY_OPTIONS = [30, 60, 90, 180];
const NOTICE_THRESHOLD = 50;

export default function SettingsStorage() {
  const [loading, setLoading] = useState(true);
  const [autoEnabled, setAutoEnabled] = useState(false);
  const [days, setDays] = useState(90);
  const [counts, setCounts] = useState({ attachments: 0, photos: 0 });
  const [cleaning, setCleaning] = useState(false);
  const [lastCleaned, setLastCleaned] = useState(false);
  const [driveOptedIn, setDriveOptedIn] = useState(false);
  const [driveConnected, setDriveConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setAutoEnabled(!!me.auto_delete_attachments_enabled);
        setDays(me.auto_delete_attachments_days || 90);
        const [atts, dumps] = await Promise.all([
          base44.entities.Attachment.list("-created_date", 500).catch(() => []),
          base44.entities.BrainDump.list("-created_date", 500).catch(() => []),
        ]);
        const photoCount = (dumps || []).filter((d) => !!d.photo_url).length;
        setCounts({ attachments: (atts || []).length, photos: photoCount });
        setDriveOptedIn(!!me.drive_photo_storage);
        try {
          const cs = await base44.functions.invoke("connectionsStatus", {});
          setDriveConnected(!!cs?.data?.drive?.connected || !!cs?.drive?.connected);
        } catch (e) {
          setDriveConnected(false);
        }
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const persist = async (enabledVal, daysVal) => {
    await base44.auth.updateMe({
      auto_delete_attachments_enabled: enabledVal,
      auto_delete_attachments_days: daysVal,
    });
  };

  const handleToggle = async (val) => {
    setAutoEnabled(val);
    try {
      await persist(val, days);
    } catch (e) {
      setAutoEnabled(!val);
    }
  };

  const handleDays = async (d) => {
    setDays(d);
    try {
      await persist(autoEnabled, d);
    } catch (e) {}
  };

  const cleanupNow = async () => {
    setCleaning(true);
    try {
      const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
      await base44.entities.Attachment.deleteMany({
        created_date: { $lt: cutoff.toISOString() },
      });
      const atts = await base44.entities.Attachment.list("-created_date", 500).catch(() => []);
      setCounts((c) => ({ ...c, attachments: (atts || []).length }));
      setLastCleaned(true);
    } catch (e) {}
    setCleaning(false);
  };

  const handleDriveToggle = async (val) => {
    setDriveOptedIn(val);
    try {
      await base44.auth.updateMe({ drive_photo_storage: val });
    } catch (e) {
      setDriveOptedIn(!val);
    }
  };

  const refreshDriveStatus = async () => {
    try {
      const cs = await base44.functions.invoke("connectionsStatus", {});
      setDriveConnected(!!cs?.data?.drive?.connected || !!cs?.drive?.connected);
    } catch (e) {
      setDriveConnected(false);
    }
  };

  const handleDriveConnect = async () => {
    setConnecting(true);
    try {
      const url = await base44.connectors.connectAppUser(DRIVE_CONNECTOR_ID);
      const popup = window.open(url, "_blank");
      const timer = setInterval(() => {
        if (!popup || popup.closed) {
          clearInterval(timer);
          refreshDriveStatus();
          setConnecting(false);
        }
      }, 500);
    } catch (e) {
      setConnecting(false);
    }
  };

  const handleDriveDisconnect = async () => {
    try {
      await base44.connectors.disconnectAppUser(DRIVE_CONNECTOR_ID);
      setDriveConnected(false);
    } catch (e) {}
  };

  const total = counts.attachments + counts.photos;
  const showNotice = total >= NOTICE_THRESHOLD;

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <Loader2 className="w-6 h-6 text-muted-foreground animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-6">
      <SettingsSubHeader title="Storage" />
      <div className="px-5 space-y-6">
        <SettingCard
          title="Your storage"
          description="Attachments and photos you've captured."
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <HardDrive className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-foreground">
                <span className="font-semibold">{counts.attachments}</span> attachments ·{" "}
                <span className="font-semibold">{counts.photos}</span> thoughts with photos
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {total === 0
                  ? "Nothing stored yet."
                  : `${total} items total in your account.`}
              </p>
            </div>
          </div>

          {showNotice && (
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-accent/10 border border-accent/20">
              <AlertCircle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-foreground">
                  You've got a lot stored
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  To keep things tidy, delete old attachments now or turn on auto-delete below.
                </p>
                <button
                  onClick={cleanupNow}
                  disabled={cleaning}
                  className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-50"
                >
                  {cleaning ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                  Delete attachments older than {days} days
                </button>
                {lastCleaned && (
                  <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-brand-green" /> Cleaned up just now
                  </p>
                )}
              </div>
            </div>
          )}
        </SettingCard>

        <SettingCard
          title="Auto-delete"
          description="Let ATARA automatically remove old attachments so storage stays manageable."
        >
          <SettingToggleRow
            title="Auto-delete old attachments"
            description="When on, attachments older than the selected number of days are deleted automatically, once a day."
            checked={autoEnabled}
            onChange={handleToggle}
          />
          {autoEnabled && (
            <div className="pt-2">
              <p className="text-xs font-semibold text-muted-foreground mb-2">Delete after</p>
              <div className="flex gap-2 flex-wrap">
                {DAY_OPTIONS.map((d) => (
                  <button
                    key={d}
                    onClick={() => handleDays(d)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      days === d
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/50 text-muted-foreground"
                    }`}
                  >
                    {d} days
                  </button>
                ))}
              </div>
            </div>
          )}
        </SettingCard>

        <SettingCard
          title="Google Drive"
          description="Store new photo captures in your own Google Drive instead of ATARA's storage."
        >
          <SettingToggleRow
            title="Save new photos to Google Drive"
            description="Keeps photos in your own Google Drive (using your Google account's storage) so they stay with you long-term. New thoughts keep working even if you don't connect."
            checked={driveOptedIn}
            onChange={handleDriveToggle}
          />
          {driveOptedIn && (
            <div className="pt-1">
              {driveConnected ? (
                <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-brand-green/10 border border-brand-green/20">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-brand-green" />
                    <span className="text-sm font-semibold text-foreground">Drive connected</span>
                  </div>
                  <button
                    onClick={handleDriveDisconnect}
                    className="text-xs font-medium text-muted-foreground hover:text-destructive"
                  >
                    Disconnect
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-muted/30">
                  <div className="flex items-center gap-2">
                    <Cloud className="w-5 h-5 text-primary" />
                    <span className="text-sm text-muted-foreground">Not connected yet</span>
                  </div>
                  <button
                    onClick={handleDriveConnect}
                    disabled={connecting}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-50"
                  >
                    {connecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Cloud className="w-4 h-4" />}
                    Connect Drive
                  </button>
                </div>
              )}
            </div>
          )}
        </SettingCard>

        <SettingCard title="Good to know" description="How auto-delete works.">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div className="space-y-2 text-xs text-muted-foreground leading-relaxed">
              <p>
                Auto-delete only removes{" "}
                <span className="text-foreground font-medium">attachments</span> — your
                captured thoughts and their text are never deleted automatically.
              </p>
              <p>
                Deleted items are removed from your account to keep things tidy. It does not
                affect files you've shared elsewhere.
              </p>
            </div>
          </div>
        </SettingCard>
      </div>
    </div>
  );
}