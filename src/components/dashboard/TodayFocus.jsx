import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Target, CheckCircle, CalendarDays } from "lucide-react";
import SectionHeader from "./SectionHeader";
import TodayFocusReminderRow from "./TodayFocusReminderRow";
import { useBrainDumps } from "@/hooks/useBrainData";
import { base44 } from "@/api/base44Client";

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const formatTime = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
};

export default function TodayFocus() {
  const { data: dumps = [], isLoading } = useBrainDumps();
  const [reminders, setReminders] = useState([]);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const [list, evs] = await Promise.all([
          base44.entities.Reminder.filter({ status: "pending" }, "remind_at", 50),
          base44.entities.CalendarEvent.list("-start_datetime", 100),
        ]);
        const now = new Date();
        const todayStart = startOfToday();
        setReminders(
          (list || [])
            .filter((r) => r.remind_at && new Date(r.remind_at) >= todayStart)
            .sort((a, b) => new Date(a.remind_at) - new Date(b.remind_at))
            .slice(0, 5)
        );
        const upcoming = (evs || [])
          .filter((e) => e.start_datetime && new Date(e.start_datetime) >= now)
          .sort((a, b) => new Date(a.start_datetime) - new Date(b.start_datetime))
          .slice(0, 5);
        setEvents(upcoming);
      } catch (e) {
        // ignore
      }
    })();
  }, []);

  const todos = (dumps || [])
    .filter((d) => d.brain_type === "DO" && d.processing_status !== "archived")
    .slice(0, 3);
  const hasItems = todos.length || reminders.length || events.length;

  if (isLoading) {
    return (
      <div className="space-y-3">
        <SectionHeader title="Today's Focus" actionLabel="Review" actionTo="/today-focus" />
        <div className="mx-5 p-5 rounded-3xl bg-card border border-border/30 h-20 animate-pulse" />
      </div>
    );
  }

  if (!hasItems) {
    return (
      <div className="space-y-3">
        <SectionHeader title="Today's Focus" actionLabel="Review" actionTo="/today-focus" />
        <div className="mx-5 p-5 rounded-3xl border border-dashed border-border/50 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-muted/50 flex items-center justify-center shrink-0">
            <Target className="w-5 h-5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Nothing on your plate</p>
            <p className="text-xs text-muted-foreground">
              To-dos, reminders, and calendar events will show up here.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <SectionHeader title="Today's Focus" actionLabel="Review" actionTo="/today-focus" />
      <div className="mx-5 space-y-2">
        {todos.map((d) => (
          <Link
            key={d.id}
            to={`/thought/${d.id}`}
            className="p-4 rounded-3xl bg-card border border-border/30 shadow-sm flex items-center gap-3"
          >
            <div className="w-9 h-9 rounded-xl bg-[#747343]/20 flex items-center justify-center shrink-0">
              <CheckCircle className="w-5 h-5 text-[#747343]" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-sm text-foreground truncate">
                {d.title || "Untitled"}
              </h4>
              {d.ai_summary && (
                <p className="text-xs text-muted-foreground mt-0.5 truncate">{d.ai_summary}</p>
              )}
            </div>
          </Link>
        ))}

        {reminders.map((r) => (
          <TodayFocusReminderRow
            key={r.id}
            reminder={r}
            onDone={(id) => setReminders((prev) => prev.filter((x) => x.id !== id))}
          />
        ))}

        {events.map((ev) => (
          <div
            key={ev.id}
            className="p-4 rounded-3xl bg-card border border-border/30 shadow-sm flex items-center gap-3"
          >
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <CalendarDays className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-sm text-foreground truncate">
                {ev.title || "Untitled event"}
              </h4>
              {!ev.all_day && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  {formatTime(ev.start_datetime)}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}