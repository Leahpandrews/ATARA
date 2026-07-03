import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQueryClient } from "@tanstack/react-query";
import { useMoodEntries } from "@/hooks/useTrackerData";
import moment from "moment";
import { Send } from "lucide-react";

const moods = [
  { emoji: "😊", label: "Great", rating: 5 },
  { emoji: "🙂", label: "Good", rating: 4 },
  { emoji: "😐", label: "Okay", rating: 3 },
  { emoji: "😕", label: "Low", rating: 2 },
  { emoji: "😔", label: "Tough", rating: 1 },
];

export default function MoodTracker() {
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const queryClient = useQueryClient();
  const { data: entries = [] } = useMoodEntries();

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await base44.entities.MoodEntry.create({
        mood: selected.label,
        rating: selected.rating,
        notes: note,
      });
      setSelected(null);
      setNote("");
      queryClient.invalidateQueries({ queryKey: ["moodEntries"] });
    } catch (e) {}
    setSaving(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-around">
        {moods.map((m) => (
          <button
            key={m.rating}
            onClick={() => setSelected(m)}
            className={`flex flex-col items-center gap-1 p-3 rounded-2xl transition-all ${
              selected?.rating === m.rating ? "bg-primary/10 scale-110" : "bg-muted/30"
            }`}
          >
            <span className="text-3xl">{m.emoji}</span>
            <span className="text-xs text-muted-foreground">{m.label}</span>
          </button>
        ))}
      </div>
      {selected && (
        <div className="flex gap-2">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a note (optional)..."
            className="flex-1 h-11 rounded-2xl bg-muted/40 border border-border/30 px-4 text-sm outline-none"
          />
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-11 h-11 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      )}
      {entries.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Recent</p>
          {entries.slice(0, 7).map((e) => {
            const mood = moods.find((m) => m.rating === e.rating);
            return (
              <div key={e.id} className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border/30">
                <span className="text-2xl">{mood?.emoji || "😐"}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{e.mood}</p>
                  {e.notes && <p className="text-xs text-muted-foreground truncate">{e.notes}</p>}
                </div>
                <span className="text-xs text-muted-foreground">{moment(e.created_date).fromNow()}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}