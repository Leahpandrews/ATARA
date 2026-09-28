import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useHabits } from "@/hooks/useTrackerData";
import { useOptimisticMutation, tempEntry } from "@/hooks/useOptimisticMutation";
import moment from "moment";
import { Plus, Flame, Check, Trash2 } from "lucide-react";
import DictateButton from "@/components/DictateButton";

export default function HabitTracker() {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const createHabitMut = useOptimisticMutation({
    queryKey: ["habits"],
    mutationFn: (data) => base44.entities.HabitEntry.create(data),
    updateCache: (old, data) => [tempEntry(data), ...(old || [])],
    toastMsg: "Couldn't add habit. Please try again.",
  });
  const updateHabitMut = useOptimisticMutation({
    queryKey: ["habits"],
    mutationFn: ({ id, updates }) => base44.entities.HabitEntry.update(id, updates),
    updateCache: (old, { id, updates }) => (old || []).map((h) => (h.id === id ? { ...h, ...updates } : h)),
    toastMsg: "Couldn't update habit. Please try again.",
  });
  const deleteHabitMut = useOptimisticMutation({
    queryKey: ["habits"],
    mutationFn: (id) => base44.entities.HabitEntry.delete(id),
    updateCache: (old, id) => (old || []).filter((h) => h.id !== id),
    toastMsg: "Couldn't delete habit. Please try again.",
  });
  const { data: habits = [] } = useHabits();
  const today = moment().format("YYYY-MM-DD");

  const handleAdd = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await createHabitMut.mutateAsync({ name: name.trim(), streak: 0, last_completed_date: "" });
      setName("");
    } catch (e) {}
    setSaving(false);
  };

  const toggleHabit = async (habit) => {
    const isDoneToday = habit.last_completed_date === today;
    const newStreak = isDoneToday ? Math.max(0, (habit.streak || 0) - 1) : (habit.streak || 0) + 1;
    try {
      await updateHabitMut.mutateAsync({
        id: habit.id,
        updates: {
          streak: newStreak,
          last_completed_date: isDoneToday ? "" : today,
        },
      });
    } catch (e) {}
  };

  const deleteHabit = async (id) => {
    try {
      await deleteHabitMut.mutateAsync(id);
    } catch (e) {}
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New habit name..."
            className="w-full h-11 rounded-2xl bg-muted/40 border border-border/30 px-4 pr-11 text-sm outline-none"
          />
          <DictateButton value={name} onChange={setName} className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9" />
        </div>
        <button
          onClick={handleAdd}
          disabled={saving || !name.trim()}
          className="w-11 h-11 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-50"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>
      {habits.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-6">No habits yet. Add one to start tracking!</p>
      ) : (
        <div className="space-y-2">
          {habits.map((h) => {
            const doneToday = h.last_completed_date === today;
            return (
              <div key={h.id} className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border/30">
                <button
                  onClick={() => toggleHabit(h)}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    doneToday ? "bg-primary text-primary-foreground" : "bg-muted/40 text-muted-foreground"
                  }`}
                >
                  <Check className="w-5 h-5" />
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${doneToday ? "text-foreground" : "text-foreground/70"}`}>{h.name}</p>
                  {h.streak > 0 && (
                    <p className="text-sm text-[#D7895A] flex items-center gap-1">
                      <Flame className="w-3 h-3" /> {h.streak} day streak
                    </p>
                  )}
                </div>
                <button onClick={() => deleteHabit(h.id)} className="w-8 h-8 flex items-center justify-center text-muted-foreground/50 hover:text-destructive">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}