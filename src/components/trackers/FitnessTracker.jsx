import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useFitnessEntries } from "@/hooks/useTrackerData";
import { useOptimisticMutation, tempEntry } from "@/hooks/useOptimisticMutation";
import moment from "moment";
import { Plus, Dumbbell, Trash2, Flame } from "lucide-react";
import DictateButton from "@/components/DictateButton";

const parseMins = (time) => {
  const m = String(time || "").match(/(\d+)/);
  return m ? parseInt(m[1], 10) : 0;
};

export default function FitnessTracker() {
  const createFitness = useOptimisticMutation({
    queryKey: ["fitnessEntries"],
    mutationFn: (data) => base44.entities.FitnessEntry.create(data),
    updateCache: (old, data) => [tempEntry(data), ...(old || [])],
    toastMsg: "Couldn't save workout. Please try again.",
  });
  const deleteFitness = useOptimisticMutation({
    queryKey: ["fitnessEntries"],
    mutationFn: (id) => base44.entities.FitnessEntry.delete(id),
    updateCache: (old, id) => (old || []).filter((e) => e.id !== id),
    toastMsg: "Couldn't delete workout. Please try again.",
  });
  const { data: entries = [] } = useFitnessEntries();
  const [type, setType] = useState("");
  const [time, setTime] = useState("");
  const [intensity, setIntensity] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);


  const handleAdd = async () => {
    if (!type.trim() || !time.trim()) return;
    setSaving(true);
    try {
      await createFitness.mutateAsync({
        type: type.trim(),
        time: time.trim(),
        intensity: intensity.trim(),
        note: note.trim(),
      });
      setType("");
      setTime("");
      setIntensity("");
      setNote("");
    } catch (e) {}
    setSaving(false);
  };

  const handleDelete = async (id) => {
    try { await deleteFitness.mutateAsync(id); } catch (e) {}
  };

  const todayKey = moment().format("YYYY-MM-DD");
  const todayMins = entries
    .filter((e) => moment(e.created_date).format("YYYY-MM-DD") === todayKey)
    .reduce((s, e) => s + parseMins(e.time), 0);
  const weekStart = moment().startOf("week");
  const weekEntries = entries.filter((e) => moment(e.created_date).isSameOrAfter(weekStart));
  const weekMins = weekEntries.reduce((s, e) => s + parseMins(e.time), 0);
  const weekCount = weekEntries.length;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex-1 grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-card border border-border/30 p-3">
            <p className="text-sm text-muted-foreground">Today</p>
            <p className="text-lg font-bold text-foreground">{todayMins}<span className="text-sm font-medium text-muted-foreground"> m</span></p>
          </div>
          <div className="rounded-2xl bg-card border border-border/30 p-3">
            <p className="text-sm text-muted-foreground">Week</p>
            <p className="text-lg font-bold text-foreground">{weekMins}<span className="text-sm font-medium text-muted-foreground"> m</span></p>
          </div>
          <div className="rounded-2xl bg-card border border-border/30 p-3">
            <p className="text-sm text-muted-foreground">Sessions</p>
            <p className="text-lg font-bold text-foreground">{weekCount}</p>
          </div>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-[#D7895A]/15 flex items-center justify-center shrink-0">
          <Dumbbell className="w-6 h-6 text-[#D7895A]" />
        </div>
      </div>

      <div className="rounded-2xl bg-muted/30 p-3 space-y-2">
        <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Log a workout</p>
        <div className="relative">
          <input value={type} onChange={(e) => setType(e.target.value)} placeholder="Type (e.g. Run, Walk, Yoga)" className="w-full h-11 rounded-2xl bg-card border border-border/30 px-4 pr-11 text-sm outline-none" />
          <DictateButton value={type} onChange={setType} className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9" />
        </div>
        <div className="relative">
          <input value={time} onChange={(e) => setTime(e.target.value)} placeholder="Time (e.g. 30 min)" className="w-full h-11 rounded-2xl bg-card border border-border/30 px-4 pr-11 text-sm outline-none" />
          <DictateButton value={time} onChange={setTime} className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9" />
        </div>
        <div className="relative">
          <input value={intensity} onChange={(e) => setIntensity(e.target.value)} placeholder="Intensity (e.g. easy, moderate, hard)" className="w-full h-11 rounded-2xl bg-card border border-border/30 px-4 pr-11 text-sm outline-none" />
          <DictateButton value={intensity} onChange={setIntensity} className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9" />
        </div>
        <div className="relative">
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (optional)" className="w-full h-11 rounded-2xl bg-card border border-border/30 px-4 pr-11 text-sm outline-none" />
          <DictateButton value={note} onChange={setNote} className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9" />
        </div>
        <button onClick={handleAdd} disabled={saving || !type || !time} className="w-full h-11 rounded-2xl bg-primary text-primary-foreground font-medium flex items-center justify-center gap-2 disabled:opacity-50">
          <Plus className="w-4 h-4" /> Log workout
        </button>
      </div>

      {entries.length > 0 ? (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Recent workouts</p>
          {entries.slice(0, 10).map((e) => (
            <div key={e.id} className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border/30">
              <div className="w-10 h-10 rounded-xl bg-[#D7895A]/15 flex items-center justify-center shrink-0">
                <Flame className="w-5 h-5 text-[#D7895A]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{e.type} · {e.time}</p>
                {e.intensity && <p className="text-sm text-muted-foreground">Intensity: {e.intensity}</p>}
                {e.note && <p className="text-sm text-muted-foreground truncate">{e.note}</p>}
              </div>
              <span className="text-sm text-muted-foreground">{moment(e.created_date).fromNow()}</span>
              <button onClick={() => handleDelete(e.id)} className="w-8 h-8 flex items-center justify-center text-muted-foreground/50 hover:text-destructive">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground text-center py-6">No workouts yet. Log one above to start tracking!</p>
      )}
    </div>
  );
}