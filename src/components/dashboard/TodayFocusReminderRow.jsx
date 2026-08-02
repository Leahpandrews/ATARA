import { useState } from "react";
import { Check, Clock, X } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function TodayFocusReminderRow({ reminder, onDone }) {
  const [busy, setBusy] = useState(false);

  const handleAction = async (action) => {
    setBusy(true);
    try {
      if (action === "done") {
        await base44.entities.Reminder.update(reminder.id, { status: "done" });
        onDone?.(reminder.id);
      } else if (action === "dismiss") {
        await base44.entities.Reminder.update(reminder.id, { status: "dismissed" });
        onDone?.(reminder.id);
      } else if (action === "snooze") {
        const snoozedUntil = new Date(Date.now() + 60 * 60 * 1000).toISOString();
        await base44.entities.Reminder.update(reminder.id, {
          remind_at: snoozedUntil,
          notified: false,
        });
        onDone?.(reminder.id);
      }
    } catch (e) {
      // ignore
    }
    setBusy(false);
  };

  return (
    <div className="flex items-center gap-2 p-3 rounded-3xl bg-card border border-border/30 shadow-sm">
      <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
        <Clock className="w-5 h-5 text-primary" />
      </div>
      <p className="flex-1 text-sm text-foreground font-medium truncate">
        {reminder.title}
      </p>
      <button
        onClick={() => handleAction("done")}
        disabled={busy}
        className="w-8 h-8 rounded-lg bg-[#747343]/20 flex items-center justify-center disabled:opacity-40 shrink-0"
        title="Mark done"
      >
        <Check className="w-4 h-4 text-[#747343]" />
      </button>
      <button
        onClick={() => handleAction("snooze")}
        disabled={busy}
        className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center disabled:opacity-40 shrink-0"
        title="Snooze 1 hour"
      >
        <Clock className="w-4 h-4 text-muted-foreground" />
      </button>
      <button
        onClick={() => handleAction("dismiss")}
        disabled={busy}
        className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center disabled:opacity-40 shrink-0"
        title="Dismiss"
      >
        <X className="w-4 h-4 text-muted-foreground" />
      </button>
    </div>
  );
}