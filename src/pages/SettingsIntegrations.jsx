import { useState, useEffect } from "react";
import {
  Mail,
  Calendar as CalendarIcon,
  HardDrive,
  Cloud,
  Box,
  Inbox,
} from "lucide-react";
import SettingsSubHeader from "@/components/settings/SettingsSubHeader";
import ConnectButton from "@/components/integrations/ConnectButton";
import {
  DRIVE_CONNECTOR_ID,
  CALENDAR_CONNECTOR_ID,
  GMAIL_CONNECTOR_ID,
} from "@/lib/connectorIds";
import { base44 } from "@/api/base44Client";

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

  useEffect(() => {
    base44.functions
      .invoke("connectionsStatus", {})
      .then((res) => setStatus(res?.data || res))
      .catch(() => setStatus({}));
  }, []);

  return (
    <div className="min-h-screen pb-6">
      <SettingsSubHeader title="Connected Accounts" />
      <div className="px-5 space-y-3">
        <p className="text-xs text-muted-foreground px-1 leading-relaxed">
          ATARA keeps your data private and works fully without connecting external
          accounts. Connect a Google account below to unlock more.
        </p>

        <div className="rounded-3xl bg-card border border-border/30 shadow-sm overflow-hidden divide-y divide-border/20">
          {LIVE.map((c) => {
            const Icon = c.icon;
            const connected = !!status?.[c.key]?.connected;
            return (
              <div key={c.name} className="flex items-center gap-4 px-4 py-4">
                <div className="w-9 h-9 rounded-xl bg-muted/40 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.note}</p>
                </div>
                <ConnectButton
                  connectorId={c.id}
                  initialConnected={connected}
                  className="shrink-0"
                />
              </div>
            );
          })}
        </div>

        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-1 pt-3">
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
                  <p className="text-xs text-muted-foreground">{c.note}</p>
                </div>
                <span className="text-[11px] font-medium text-muted-foreground/80 px-2.5 py-1 rounded-full bg-muted/50 border border-border/30 shrink-0">
                  Coming later
                </span>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-muted-foreground/70 px-1 leading-relaxed pt-1">
          In the meantime, you can upload files and paste cloud-storage links directly
          onto any thought.
        </p>
      </div>
    </div>
  );
}