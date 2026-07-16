import { useState, useEffect } from "react";
import { Loader2, HardDrive, Calendar as CalendarIcon, Mail, FileText, Clock } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { connectionsStatus } from "@/functions/connectionsStatus";
import SettingsSubHeader from "@/components/settings/SettingsSubHeader";
import IntegrationCard from "@/components/integrations/IntegrationCard";
import moment from "moment";

const CONNECTORS = [
  {
    id: "6a58f678edae0ac85b8f0cd0",
    key: "drive",
    name: "Google Drive",
    icon: HardDrive,
    description: "Browse and read your files as part of your second brain.",
  },
  {
    id: "6a58f7239b9f119afcee6f96",
    key: "calendar",
    name: "Google Calendar",
    icon: CalendarIcon,
    description: "Read and create events and reminders.",
  },
  {
    id: "6a58f58a64e3db9369daf8cf",
    key: "gmail",
    name: "Gmail",
    icon: Mail,
    description: "Send reminders and read replies to your messages.",
  },
];

const empty = { drive: { connected: false }, calendar: { connected: false }, gmail: { connected: false } };

export default function SettingsIntegrations() {
  const [loading, setLoading] = useState(true);
  const [statuses, setStatuses] = useState(empty);
  const [busy, setBusy] = useState(null);

  const fetchStatus = async () => {
    try {
      const res = await connectionsStatus({});
      const data = res.data || res;
      if (!data.error) setStatuses(data);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => {
    base44.auth.isAuthenticated().then((authed) => {
      if (authed) fetchStatus();
      else setLoading(false);
    });
  }, []);

  const handleConnect = async (connectorId, key) => {
    setBusy(key);
    try {
      const url = await base44.connectors.connectAppUser(connectorId);
      const popup = window.open(url, "_blank");
      const timer = setInterval(() => {
        if (!popup || popup.closed) {
          clearInterval(timer);
          fetchStatus();
          setBusy(null);
        }
      }, 500);
    } catch (e) {
      setBusy(null);
    }
  };

  const handleDisconnect = async (connectorId, key) => {
    setBusy(key);
    try {
      await base44.connectors.disconnectAppUser(connectorId);
      setStatuses((s) => ({ ...s, [key]: { connected: false } }));
    } catch (e) {}
    setBusy(null);
  };

  const renderPreview = (key, status) => {
    if (key === "drive") {
      const files = status.files || [];
      if (!files.length) return <p className="text-xs text-muted-foreground">No recent files found.</p>;
      return (
        <ul className="space-y-1.5">
          {files.map((f) => (
            <li key={f.id} className="flex items-center gap-2 text-xs text-foreground">
              <FileText className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <span className="truncate">{f.name}</span>
            </li>
          ))}
        </ul>
      );
    }
    if (key === "calendar") {
      const events = status.events || [];
      if (!events.length) return <p className="text-xs text-muted-foreground">No upcoming events.</p>;
      return (
        <ul className="space-y-1.5">
          {events.map((ev) => (
            <li key={ev.id} className="flex items-center gap-2 text-xs text-foreground">
              <Clock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <span className="truncate flex-1">{ev.summary || "Untitled"}</span>
              {ev.start && <span className="text-muted-foreground shrink-0">{moment(ev.start).format("MMM D")}</span>}
            </li>
          ))}
        </ul>
      );
    }
    if (key === "gmail") {
      return (
        <p className="text-xs text-foreground">
          Connected as <span className="font-medium">{status.emailAddress}</span>
        </p>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <Loader2 className="w-6 h-6 text-muted-foreground animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-6">
      <SettingsSubHeader title="Connected Accounts" />
      <div className="px-5 space-y-3">
        <p className="text-xs text-muted-foreground px-1 leading-relaxed">
          Connect your own accounts. Each stays private to you — ATARA only accesses what you allow.
        </p>
        {CONNECTORS.map((c) => {
          const status = statuses[c.key] || { connected: false };
          return (
            <IntegrationCard
              key={c.key}
              icon={c.icon}
              name={c.name}
              description={c.description}
              connected={!!status.connected}
              busy={busy === c.key}
              onConnect={() => handleConnect(c.id, c.key)}
              onDisconnect={() => handleDisconnect(c.id, c.key)}
            >
              {renderPreview(c.key, status)}
            </IntegrationCard>
          );
        })}
      </div>
    </div>
  );
}