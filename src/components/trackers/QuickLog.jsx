import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { useOptimisticMutation, tempEntry } from "@/hooks/useOptimisticMutation";
import DictateButton from "@/components/DictateButton";
import { Sparkles, Loader2, CheckCircle } from "lucide-react";

/**
 * AI-powered voice/text quick-log for trackers.
 * Users speak or type naturally; the assistant routes to mood, symptom, or habit.
 */
export default function QuickLog() {
  const [text, setText] = useState("");
  const [status, setStatus] = useState("idle"); // idle | processing | done
  const [result, setResult] = useState(null);
  const { toast } = useToast();
  const createMood = useOptimisticMutation({
    queryKey: ["moodEntries"],
    mutationFn: (data) => base44.entities.MoodEntry.create(data),
    updateCache: (old, data) => [tempEntry(data), ...(old || [])],
    toastMsg: "Couldn't save entry. Please try again.",
  });
  const createSymptom = useOptimisticMutation({
    queryKey: ["symptomEntries"],
    mutationFn: (data) => base44.entities.SymptomEntry.create(data),
    updateCache: (old, data) => [tempEntry(data), ...(old || [])],
    toastMsg: "Couldn't save entry. Please try again.",
  });
  const createHabit = useOptimisticMutation({
    queryKey: ["habits"],
    mutationFn: (data) => base44.entities.HabitEntry.create(data),
    updateCache: (old, data) => [tempEntry(data), ...(old || [])],
    toastMsg: "Couldn't save entry. Please try again.",
  });
  const updateHabit = useOptimisticMutation({
    queryKey: ["habits"],
    mutationFn: ({ id, updates }) => base44.entities.HabitEntry.update(id, updates),
    updateCache: (old, { id, updates }) => (old || []).map((h) => (h.id === id ? { ...h, ...updates } : h)),
    toastMsg: "Couldn't update habit. Please try again.",
  });

  const handleLog = async () => {
    if (!text.trim()) return;
    setStatus("processing");
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `You are an assistant for a personal wellness tracker app. Parse the user's input and determine which tracker it belongs to.

User's input: "${text}"

Respond with JSON:
- tracker: one of "mood", "symptom", or "habit"
- For mood: { tracker: "mood", mood: string (label like "Great","Good","Okay","Low","Tough"), rating: number 1-5, notes: string }
- For symptom: { tracker: "symptom", symptom: string, severity: number 1-5, notes: string }
- For habit: { tracker: "habit", habit_name: string, action: "check" | "add" }

Examples:
- "I'm feeling great today" → mood, Great, 5
- "I have a mild headache" → symptom, headache, 2
- "I did my morning run" → habit check, morning run
- "Add a habit called drink water" → habit add, drink water
- "Feeling anxious, pretty strong" → symptom, anxiety, 4`,
        response_json_schema: {
          type: "object",
          properties: {
            tracker: { type: "string", enum: ["mood", "symptom", "habit"] },
            mood: { type: "string" },
            rating: { type: "number" },
            notes: { type: "string" },
            symptom: { type: "string" },
            severity: { type: "number" },
            habit_name: { type: "string" },
            action: { type: "string", enum: ["check", "add"] },
          },
          required: ["tracker"],
        },
      });
      const parsed = typeof res === "string" ? JSON.parse(res) : res;

      let summary = "";
      if (parsed.tracker === "mood") {
        await createMood.mutateAsync({
          mood: parsed.mood || "Okay",
          rating: parsed.rating || 3,
          notes: parsed.notes || text,
        });
        summary = `Logged mood: ${parsed.mood || "Okay"} (${parsed.rating || 3}/5)`;
      } else if (parsed.tracker === "symptom") {
        await createSymptom.mutateAsync({
          symptom: parsed.symptom || "Unknown",
          severity: parsed.severity || 3,
          notes: parsed.notes || "",
        });
        summary = `Logged symptom: ${parsed.symptom || "Unknown"} (${parsed.severity || 3}/5)`;
      } else if (parsed.tracker === "habit") {
        if (parsed.action === "add") {
          await createHabit.mutateAsync({
            name: parsed.habit_name || "New habit",
            streak: 0,
            last_completed_date: "",
          });
          summary = `Added habit: ${parsed.habit_name || "New habit"}`;
        } else {
          // check off existing habit by fuzzy name match
          const habits = await base44.entities.HabitEntry.list();
          const match = (habits || []).find((h) =>
            (h.name || "").toLowerCase().includes((parsed.habit_name || "").toLowerCase())
          );
          if (match) {
            const today = new Date().toISOString().split("T")[0];
            const isDoneToday = match.last_completed_date === today;
            const newStreak = isDoneToday
              ? Math.max(0, (match.streak || 0) - 1)
              : (match.streak || 0) + 1;
            await updateHabit.mutateAsync({
              id: match.id,
              updates: {
                streak: newStreak,
                last_completed_date: isDoneToday ? "" : today,
              },
            });
            summary = `${isDoneToday ? "Unchecked" : "Checked off"} habit: ${match.name}`;
          } else {
            await createHabit.mutateAsync({
              name: parsed.habit_name || "New habit",
              streak: 1,
              last_completed_date: new Date().toISOString().split("T")[0],
            });
            summary = `Created & checked habit: ${parsed.habit_name || "New habit"}`;
          }
        }
      }
      setResult(summary);
      setStatus("done");
      setText("");
    } catch (e) {
      setStatus("idle");
      toast({ description: "Couldn't process your request. Please try again." });
    }
  };

  if (status === "processing") {
    return (
      <div className="p-5 rounded-3xl bg-primary/5 border border-primary/20 flex items-center gap-3">
        <Loader2 className="w-5 h-5 text-primary animate-spin" />
        <p className="text-sm text-foreground">Assistant is logging that...</p>
      </div>
    );
  }

  if (status === "done" && result) {
    return (
      <div
        className="p-4 rounded-3xl bg-primary/5 border border-primary/20 flex items-center gap-3 cursor-pointer"
        onClick={() => {
          setStatus("idle");
          setResult(null);
        }}
      >
        <CheckCircle className="w-5 h-5 text-primary shrink-0" />
        <p className="text-sm text-foreground flex-1">{result}</p>
        <span className="text-sm text-muted-foreground">Tap to log more</span>
      </div>
    );
  }

  return (
    <div className="p-4 rounded-3xl bg-primary/5 border border-primary/20">
      <p className="text-sm font-semibold text-primary uppercase tracking-wide flex items-center gap-1.5 mb-2">
        <Sparkles className="w-3.5 h-3.5" /> Quick Log with Assistant
      </p>
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLog()}
            placeholder="Speak or type... e.g. 'I'm feeling great' or 'mild headache'"
            className="w-full h-11 rounded-2xl bg-background/60 border border-border/30 px-4 text-sm outline-none focus:ring-1 focus:ring-primary pr-10"
          />
          <DictateButton value={text} onChange={setText} className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8" />
        </div>
        <button
          onClick={handleLog}
          disabled={!text.trim()}
          className="h-11 px-5 rounded-2xl bg-primary text-primary-foreground font-semibold text-sm disabled:opacity-50"
        >
          Log
        </button>
      </div>
    </div>
  );
}