import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQueryClient } from "@tanstack/react-query";
import { useTrackerEntries } from "@/hooks/useTrackerData";
import moment from "moment";
import { Plus, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import DictateButton from "@/components/DictateButton";

export default function CustomTrackerCard({ tracker }) {
  const queryClient = useQueryClient();
  const { data: allEntries = [] } = useTrackerEntries();
  const entries = allEntries.filter((e) => e.tracker_id === tracker.id);
  const fields = tracker.fields || [];
  const [values, setValues] = useState({});
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["trackerEntries"] });
  const setField = (name, v) => setValues((s) => ({ ...s, [name]: v }));

  const valid = fields.every(
    (f) => !f.required || (values[f.name] !== undefined && values[f.name] !== "" && values[f.name] !== null)
  );

  const handleAdd = async () => {
    if (!valid) return;
    setSaving(true);
    try {
      await base44.entities.TrackerEntry.create({
        tracker_id: tracker.id,
        data: values,
        notes: notes.trim(),
      });
      setValues({});
      setNotes("");
      refresh();
    } catch (e) {}
    setSaving(false);
  };

  const handleDelete = async (id) => {
    try { await base44.entities.TrackerEntry.delete(id); refresh(); } catch (e) {}
  };

  const accent = tracker.color || "#747343";

  return (
    <div className="rounded-3xl bg-card border border-border/30 shadow-sm overflow-hidden">
      <button onClick={() => setOpen((o) => !o)} className="w-full flex items-center gap-3 p-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: accent + "22" }}>
          <span className="text-xl">{tracker.emoji || "📊"}</span>
        </div>
        <div className="flex-1 text-left">
          <p className="font-semibold text-sm text-foreground">{tracker.name}</p>
          <p className="text-xs text-muted-foreground">{entries.length} {entries.length === 1 ? "entry" : "entries"}</p>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-3">
          <div className="space-y-2">
            {fields.map((f) => (
              <div key={f.name}>
                <label className="text-xs font-semibold text-muted-foreground mb-1 block">{f.name}{f.required ? " *" : ""}</label>
                {f.type === "scale" ? (
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        onClick={() => setField(f.name, n)}
                        className={`w-9 h-9 rounded-xl text-sm font-medium transition-colors ${values[f.name] === n ? "bg-primary text-primary-foreground" : "bg-muted/40 text-muted-foreground border border-border/30"}`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="relative">
                    <input
                      type={f.type === "number" ? "number" : "text"}
                      inputMode={f.type === "number" ? "numeric" : undefined}
                      value={values[f.name] ?? ""}
                      onChange={(e) => setField(f.name, e.target.value)}
                      className="w-full h-11 rounded-2xl bg-muted/40 border border-border/30 px-4 pr-11 text-sm outline-none"
                    />
                    <DictateButton value={values[f.name] ?? ""} onChange={(v) => setField(f.name, v)} className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9" />
                  </div>
                )}
              </div>
            ))}
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">Note</label>
              <div className="relative">
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add a note (optional)..."
                  className="w-full h-11 rounded-2xl bg-muted/40 border border-border/30 px-4 pr-11 text-sm outline-none"
                />
                <DictateButton value={notes} onChange={setNotes} className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9" />
              </div>
            </div>
          </div>
          <button
            onClick={handleAdd}
            disabled={saving || !valid}
            className="w-full h-11 rounded-2xl bg-primary text-primary-foreground font-medium flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" /> Add entry
          </button>

          {entries.length > 0 && (
            <div className="space-y-2 pt-1">
              {entries.slice(0, 8).map((e) => (
                <div key={e.id} className="flex items-center gap-3 p-3 rounded-2xl bg-muted/30">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">
                      {fields.map((f) => e.data?.[f.name]).filter(Boolean).join(" · ") || "Entry"}
                    </p>
                    {e.notes && <p className="text-xs text-muted-foreground truncate">{e.notes}</p>}
                  </div>
                  <span className="text-xs text-muted-foreground">{moment(e.created_date).fromNow()}</span>
                  <button onClick={() => handleDelete(e.id)} className="w-8 h-8 flex items-center justify-center text-muted-foreground/50 hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}