import { useState, useEffect } from "react";
import {
  Mail,
  Calendar as CalendarIcon,
  HardDrive,
  Cloud,
  Box,
  Inbox,
  Lock,
} from "lucide-react";
import SettingsSubHeader from "@/components/settings/SettingsSubHeader";
import ConnectButton from "@/components/integrations/ConnectButton";
import {
  DRIVE_CONNECTOR_ID,
  CALENDAR_CONNECTOR_ID,
  GMAIL_CONNECTOR_ID,
} from "@/lib/connectorIds";
import { base44 } from "@/api/base44Client";
import { useEntitlements } from "@/hooks/useEntitlements";
import UpgradeSheet from "@/components/UpgradeSheet";
import GmailImportCard from "@/components/integrations/GmailImportCard";

const LIVE = [
  {
    name: "Google Drive",
    icon: HardDrive,
    note: "Save captured photos & attach files from your Drive",
    id: DRIVE_CONNECTOR_ID,
    key: "drive",
  },
  {
    name: "Google Calendar",
    icon: CalendarIcon,
    note: "Sync events & turn thoughts into scheduled events",
    id: CALENDAR_CONNECTOR_ID,
    key: "calendar",
  },
  {
    name: "Gmail",
    icon: Mail,
    note: "Send reminder nudges & read replies",
    id: GMAIL_CONNECTOR_ID,
    key: "gmail",
  },
];

const COMING_LATER = [
  { name: "Dropbox", icon: Box, note: "Link files from Dropbox" },
  { name: "OneDrive", icon: Cloud, note: "Link files from OneDrive" },
  { name: "Outlook", icon: Inbox, note: "Mail & calendar via Outlook" },
];

export default function SettingsIntegrations() {
  const [status, setStatus] = useState(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const { isPaid } = useEntitlements();

  useEffect(() => {
    base44.functions
      .invoke("connectionsStatus", {})
      .then((res) => setStatus(res?.data || res))
      .catch(() => setStatus({}));
  }, []);

  const connectedCount = LIVE.filter((c) => status?.[c.key]?.connected).length;
  const limitReached = !isPaid && connectedCount >= 1;

  return (
    <div className="min-h-screen pb-6">
      <SettingsSubHeader title="Connected Accounts" />
      <div className="px-5 space-y-3">
        <p className="text-sm text-muted-foreground px-1 leading-relaxed">
          ATARA keeps your data private and works fully without connecting external
          accounts. Connect a Google account below to unlock more.
        </p>

        <div className="rounded-3xl bg-card border border-border/30 shadow-sm overflow-hidden divide-y divide-border/20">
          {LIVE.map((c) => {
            const Icon = c.icon;
            const connected = !!status?.[c.key]?.connected;
            const locked = limitReached && !connected;
            return (
              <div key={c.name} className="flex items-center gap-4 px-4 py-4">
                <div className="w-9 h-9 rounded-xl bg-muted/40 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground flex items-center gap-1.5">
                    {c.name}
                    {locked && <Lock className="w-3 h-3 text-muted-foreground" />}
                  </p>
                  <p className="text-sm text-muted-foreground">{c.note}</p>
                </div>
                {locked ? (
                  <button
                    type="button"
                    onClick={() => setUpgradeOpen(true)}
                    className="shrink-0 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium"
                  >
                    Upgrade
                  </button>
                ) : (
                  <ConnectButton
                    connectorId={c.id}
                    initialConnected={connected}
                    className="shrink-0"
                  />
                )}
              </div>
            );
          })}
        </div>

        <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide px-1 pt-3">
          Coming later
        </p>
        <div className="rounded-3xl bg-card border border-border/30 shadow-sm overflow-hidden divide-y divide-border/20">
          {COMING_LATER.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.name} className="flex items-center gap-4 px-4 py-4">
                <div className="w-9 h-9 rounded-xl bg-muted/40 flex items-center justify-center shrink-0 opacity-60">
                  <Icon className="w-5 h-5 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{c.name}</p>
                  <p className="text-sm text-muted-foreground">{c.note}</p>
                </div>
                <span className="text-sm font-medium text-muted-foreground/80 px-2.5 py-1 rounded-full bg-muted/50 border border-border/30 shrink-0">
                  Coming later
                </span>
              </div>
            );
          })}
        </div>

        {status?.gmail?.connected && (
          <div className="pt-1">
            <GmailImportCard connected={true} />
          </div>
        )}

        <p className="text-sm text-muted-foreground/70 px-1 leading-relaxed pt-1">
          In the meantime, you can upload files and paste cloud-storage links directly
          onto any thought.
        </p>
      </div>
      <UpgradeSheet open={upgradeOpen} onClose={() => setUpgradeOpen(false)} feature="multiple_integrations" />
    </div>
  );
}