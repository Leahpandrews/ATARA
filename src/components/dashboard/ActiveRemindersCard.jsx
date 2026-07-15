import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Check, Clock, X } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function ActiveRemindersCard() {
  const [reminders, setReminders] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    fetchReminders();
  }, []);

  const fetchReminders = async () => {
    try {
      const list = await base44.entities.Reminder.filter({ status: "pending" }, "remind_at", 50);
      const now = new Date();
      const due = (list || []).filter((r) => r.remind_at && new Date(r.remind_at) <= now);
      setReminders(due);
    } catch (e) {
      setReminders([]);
    }
  };

  const handleAction = async (id, action) => {
    setBusyId(id);
    try {
      if (action === "done") {
        await base44.entities.Reminder.update(id, { status: "done" });
      } else if (action === "dismiss") {
        await base44.entities.Reminder.update(id, { status: "dismissed" });
      } else if (action === "snooze") {
        const snoozedUntil = new Date(Date.now() + 60 * 60 * 1000).toISOString();
        await base44.entities.Reminder.update(id, { remind_at: snoozedUntil, notified: false });
      }
      await fetchReminders();
    } catch (e) {}
    setBusyId(null);
  };

  if (!reminders || reminders.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        className="mx-5 p-4 rounded-3xl bg-primary/5 border border-primary/20 shadow-sm"
      >
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
            <Bell className="w-4 h-4 text-primary" />
          </div>
          <p className="text-sm font-bold text-foreground">
            {reminders.length} reminder{reminders.length === 1 ? "" : "s"} due
          </p>
        </div>

        <div className="space-y-2">
          {reminders.map((r) => (
            <div key={r.id} className="flex items-center gap-2 p-3 rounded-2xl bg-card border border-border/30">
              <p className="flex-1 text-sm text-foreground font-medium">{r.title}</p>
              <button
                onClick={() => handleAction(r.id, "done")}
                disabled={busyId === r.id}
                className="w-8 h-8 rounded-lg bg-[#747343]/20 flex items-center justify-center disabled:opacity-40 shrink-0"
                title="Mark done"
              >
                <Check className="w-4 h-4 text-[#747343]" />
              </button>
              <button
                onClick={() => handleAction(r.id, "snooze")}
                disabled={busyId === r.id}
                className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center disabled:opacity-40 shrink-0"
                title="Snooze 1 hour"
              >
                <Clock className="w-4 h-4 text-muted-foreground" />
              </button>
              <button
                onClick={() => handleAction(r.id, "dismiss")}
                disabled={busyId === r.id}
                className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center disabled:opacity-40 shrink-0"
                title="Dismiss"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}