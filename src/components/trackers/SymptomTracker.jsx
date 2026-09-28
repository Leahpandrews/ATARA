import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useSymptomEntries } from "@/hooks/useTrackerData";
import { useOptimisticMutation, tempEntry } from "@/hooks/useOptimisticMutation";
import moment from "moment";
import { Send } from "lucide-react";
import DictateButton from "@/components/DictateButton";

const severityLabels = ["Mild", "Mild", "Moderate", "Strong", "Severe"];

export default function SymptomTracker() {
  const [symptom, setSymptom] = useState("");
  const [severity, setSeverity] = useState(3);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const createSymptom = useOptimisticMutation({
    queryKey: ["symptomEntries"],
    mutationFn: (data) => base44.entities.SymptomEntry.create(data),
    updateCache: (old, data) => [tempEntry(data), ...(old || [])],
    toastMsg: "Couldn't save symptom. Please try again.",
  });
  const { data: entries = [] } = useSymptomEntries();

  const handleSave = async () => {
    if (!symptom.trim()) return;
    setSaving(true);
    try {
      await createSymptom.mutateAsync({
        symptom: symptom.trim(),
        severity,
        notes: note,
      });
      setSymptom("");
      setNote("");
      setSeverity(3);
    } catch (e) {}
    setSaving(false);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <div className="relative">
          <input
            value={symptom}
            onChange={(e) => setSymptom(e.target.value)}
            placeholder="What symptom? (e.g. headache)"
            className="w-full h-11 rounded-2xl bg-muted/40 border border-border/30 px-4 pr-11 text-sm outline-none"
          />
          <DictateButton value={symptom} onChange={setSymptom} className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9" />
        </div>
        <div>
          <div className="flex justify-between text-sm text-muted-foreground mb-1">
            <span>Severity</span>
            <span>{severity}/5 · {severityLabels[severity - 1]}</span>
          </div>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                onClick={() => setSeverity(s)}
                className={`flex-1 h-10 rounded-xl text-sm font-semibold transition-colors ${
                  severity >= s ? "bg-primary text-primary-foreground" : "bg-muted/40 text-muted-foreground"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="relative">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a note (optional)..."
            className="w-full h-11 rounded-2xl bg-muted/40 border border-border/30 px-4 pr-11 text-sm outline-none"
          />
          <DictateButton value={note} onChange={setNote} className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9" />
        </div>
        <button
          onClick={handleSave}
          disabled={saving || !symptom.trim()}
          className="w-full h-12 rounded-full bg-primary text-primary-foreground font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <Send className="w-4 h-4" /> Log symptom
        </button>
      </div>
      {entries.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Recent</p>
          {entries.slice(0, 10).map((e) => (
            <div key={e.id} className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border/30">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{e.symptom}</p>
                {e.notes && <p className="text-sm text-muted-foreground truncate">{e.notes}</p>}
              </div>
              <span className="text-sm font-semibold px-2 py-1 rounded-full bg-primary/10 text-primary">{e.severity}/5</span>
              <span className="text-sm text-muted-foreground">{moment(e.created_date).fromNow()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}