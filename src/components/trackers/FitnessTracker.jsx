import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQueryClient } from "@tanstack/react-query";
import { useFitnessEntries } from "@/hooks/useTrackerData";
import moment from "moment";
import { Plus, Dumbbell, Trash2, Flame } from "lucide-react";

const ACTIVITIES = ["Run", "Walk", "Gym", "Yoga", "Cycling", "Swim", "Other"];
const INTENSITIES = [
  { id: "low", label: "Easy" },
  { id: "medium", label: "Steady" },
  { id: "high", label: "Hard" },
];
const QUICK_DURATION = [15, 30, 45, 60];

const intensityColor = (i) =>
  i === "high" ? "text-destructive" : i === "medium" ? "text-[#D7895A]" : "text-[#8A939F]";

export default function FitnessTracker() {
  const queryClient = useQueryClient();
  const { data: entries = [] } = useFitnessEntries();
  const [activity, setActivity] = useState("");
  const [duration, setDuration] = useState("");
  const [intensity, setIntensity] = useState("medium");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["fitnessEntries"] });

  const handleAdd = async () => {
    const mins = parseInt(duration, 10);
    if (!activity || !mins || mins <= 0) return;
    setSaving(true);
    try {
      await base44.entities.FitnessEntry.create({
        activity,
        duration_minutes: mins,
        intensity,
        notes: note.trim(),
      });
      setActivity("");
      setDuration("");
      setIntensity("medium");
      setNote("");
      refresh();
    } catch (e) {}
    setSaving(false);
  };

  const handleDelete = async (id) => {
    try {
      await base44.entities.FitnessEntry.delete(id);
      refresh();
    } catch (e) {}
  };

  const todayKey = moment().format("YYYY-MM-DD");
  const todayMins = entries
    .filter((e) => moment(e.created_date).format("YYYY-MM-DD") === todayKey)
    .reduce((s, e) => s + (e.duration_minutes || 0), 0);

  const weekStart = moment().startOf("week");
  const weekMins = entries
    .filter((e) => moment(e.created_date).isSameOrAfter(weekStart))
    .reduce((s, e) => s + (e.duration_minutes || 0), 0);
  const weekCount = entries.filter((e) => moment(e.created_date).isSameOrAfter(weekStart)).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex-1 grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-card border border-border/30 p-3">
            <p className="text-xs text-muted-foreground">Today</p>
            <p className="text-lg font-bold text-foreground">{todayMins}<span className="text-xs font-medium text-muted-foreground"> m</span></p>
          </div>
          <div className="rounded-2xl bg-card border border-border/30 p-3">
            <p className="text-xs text-muted-foreground">Week</p>
            <p className="text-lg font-bold text-foreground">{weekMins}<span className="text-xs font-medium text-muted-foreground"> m</span></p>
          </div>
          <div className="rounded-2xl bg-card border border-border/30 p-3">
            <p className="text-xs text-muted-foreground">Sessions</p>
            <p className="text-lg font-bold text-foreground">{weekCount}</p>
          </div>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-[#D7895A]/15 flex items-center justify-center shrink-0">
          <Dumbbell className="w-6 h-6 text-[#D7895A]" />
        </div>
      </div>

      <div className="rounded-2xl bg-muted/30 p-3 space-y-2">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Log a workout</p>
        <div className="flex flex-wrap gap-2">
          {ACTIVITIES.map((a) => (
            <button
              key={a}
              onClick={() => setActivity(a)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                activity === a ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground border border-border/30"
              }`}
            >
              {a}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {QUICK_DURATION.map((m) => (
            <button
              key={m}
              onClick={() => setDuration(String(m))}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                duration === String(m) ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground border border-border/30"
              }`}
            >
              {m} min
            </button>
          ))}
        </div>
        <input
          value={duration}
          onChange={(e) => setDuration(e.target.value.replace(/[^0-9]/g, ""))}
          placeholder="Custom minutes..."
          inputMode="numeric"
          className="w-full h-11 rounded-2xl bg-card border border-border/30 px-4 text-sm outline-none"
        />
        <div className="flex gap-2">
          {INTENSITIES.map((i) => (
            <button
              key={i.id}
              onClick={() => setIntensity(i.id)}
              className={`flex-1 h-10 rounded-2xl text-xs font-medium transition-colors ${
                intensity === i.id ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground border border-border/30"
              }`}
            >
              {i.label}
            </button>
          ))}
        </div>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Add a note (optional)..."
          className="w-full h-11 rounded-2xl bg-card border border-border/30 px-4 text-sm outline-none"
        />
        <button
          onClick={handleAdd}
          disabled={saving || !activity || !duration}
          className="w-full h-11 rounded-2xl bg-primary text-primary-foreground font-medium flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Plus className="w-4 h-4" /> Log workout
        </button>
      </div>

      {entries.length > 0 ? (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Recent workouts</p>
          {entries.slice(0, 10).map((e) => (
            <div key={e.id} className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border/30">
              <div className="w-10 h-10 rounded-xl bg-[#D7895A]/15 flex items-center justify-center shrink-0">
                <Flame className={`w-5 h-5 ${intensityColor(e.intensity)}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{e.activity} · {e.duration_minutes} min</p>
                {e.notes && <p className="text-xs text-muted-foreground truncate">{e.notes}</p>}
              </div>
              <span className="text-xs text-muted-foreground">{moment(e.created_date).fromNow()}</span>
              <button onClick={() => handleDelete(e.id)} className="w-8 h-8 flex items-center justify-center text-muted-foreground/50 hover:text-destructive">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground text-center py-6">
          No workouts yet. Log one above to start tracking!
        </p>
      )}
    </div>
  );
}