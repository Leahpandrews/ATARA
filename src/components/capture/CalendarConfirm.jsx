import { useState } from "react";
import BackButton from "@/components/BackButton";
import { Sparkles, Clock, Plus, Check } from "lucide-react";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import DictateButton from "@/components/DictateButton";

function toDateStr(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  } catch (e) {
    return "";
  }
}
function toTimeInput(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export default function CalendarConfirm({ result, calendarEvent, brainDumpId, onDone }) {
  const baseDate = result.scheduled_event?.start?.slice(0, 10) || "";
  const [allDay, setAllDay] = useState(!!result.scheduled_event?.all_day || !result.scheduled_event?.start);
  const [startTime, setStartTime] = useState(
    result.scheduled_event?.start && !result.scheduled_event.all_day ? toTimeInput(result.scheduled_event.start) : ""
  );
  const [endTime, setEndTime] = useState(
    result.scheduled_event?.end && !result.scheduled_event.all_day ? toTimeInput(result.scheduled_event.end) : ""
  );
  const [relatedTasks, setRelatedTasks] = useState(result.related_tasks || []);
  const [selectedTasks, setSelectedTasks] = useState(new Set());
  const [customTask, setCustomTask] = useState("");
  const [saving, setSaving] = useState(false);

  const toggleTask = (t) => {
    setSelectedTasks((prev) => {
      const n = new Set(prev);
      if (n.has(t)) n.delete(t);
      else n.add(t);
      return n;
    });
  };

  const addCustom = () => {
    const t = customTask.trim();
    if (!t) return;
    setRelatedTasks((prev) => (prev.includes(t) ? prev : [...prev, t]));
    setSelectedTasks((prev) => new Set([...prev, t]));
    setCustomTask("");
  };

  const handleConfirm = async () => {
    setSaving(true);
    let addedTasks = [];
    try {
      if (calendarEvent?.id && !allDay && (startTime || endTime)) {
        const startISO = startTime ? `${baseDate}T${startTime}:00` : calendarEvent.start_datetime;
        const endISO = endTime ? `${baseDate}T${endTime}:00` : startISO || calendarEvent.end_datetime;
        await base44.entities.CalendarEvent.update(calendarEvent.id, {
          start_datetime: startISO,
          end_datetime: endISO,
          all_day: false,
        });
      } else if (calendarEvent?.id && allDay) {
        await base44.entities.CalendarEvent.update(calendarEvent.id, { all_day: true });
      }

      const tasks = [...selectedTasks];
      if (customTask.trim()) tasks.push(customTask.trim());
      addedTasks = tasks;
      for (const t of tasks) {
        try {
          await base44.entities.Reminder.create({
            brain_dump_id: brainDumpId,
            title: t,
            remind_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            status: "pending",
          });
        } catch (e) {}
      }
    } catch (e) {}
    setSaving(false);
    onDone({ ...result, added_tasks: addedTasks });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex items-center justify-between px-5 h-14">
        <BackButton />
        <h2 className="font-semibold text-foreground">Calendar</h2>
        <div className="w-6" />
      </div>

      <div className="flex-1 px-5">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <div className="flex justify-center mb-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Check className="w-6 h-6 text-primary" />
            </div>
          </div>
          <h1 className="text-xl font-bold text-foreground text-center">Added to your calendar</h1>
          <p className="text-sm text-muted-foreground text-center mt-1">
            "{result.title}" on {toDateStr(result.scheduled_event?.start)}
          </p>
        </motion.div>

        {/* Time */}
        <div className="p-4 rounded-3xl bg-card border border-border/30 mb-4">
          <p className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" /> Add a start or end time?
          </p>
          <label className="flex items-center gap-2 mb-3 text-sm text-muted-foreground">
            <input type="checkbox" checked={allDay} onChange={(e) => setAllDay(e.target.checked)} className="w-4 h-4 rounded" />
            All-day
          </label>
          {!allDay && (
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <label className="text-xs text-muted-foreground block mb-1">Start</label>
                <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
              </div>
              <div className="flex-1">
                <label className="text-xs text-muted-foreground block mb-1">End</label>
                <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
              </div>
            </div>
          )}
        </div>

        {/* Related tasks */}
        <div className="p-4 rounded-3xl bg-card border border-border/30">
          <p className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <Plus className="w-4 h-4 text-primary" /> Related tasks or reminders?
          </p>
          {relatedTasks.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {relatedTasks.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => toggleTask(t)}
                  className={`px-3 py-2 rounded-full text-sm border transition-colors ${
                    selectedTasks.has(t)
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-muted/40 text-foreground border-border/40"
                  }`}
                >
                  {selectedTasks.has(t) && <Check className="inline w-3 h-3 mr-1" />}
                  {t}
                </button>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Input
                value={customTask}
                onChange={(e) => setCustomTask(e.target.value)}
                placeholder="Add your own..."
                onKeyDown={(e) => {
                  if (e.key === "Enter") addCustom();
                }}
                className="pr-11"
              />
              <DictateButton value={customTask} onChange={setCustomTask} className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9" />
            </div>
            <Button type="button" variant="outline" onClick={addCustom}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="px-5 pb-6 pt-4">
        <Button
          onClick={handleConfirm}
          disabled={saving}
          className="w-full h-14 rounded-full bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
        >
          {saving ? (
            <div className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
          ) : (
            <Sparkles className="w-5 h-5" />
          )}
          {saving ? "Saving..." : "Done"}
        </Button>
      </div>
    </div>
  );
}