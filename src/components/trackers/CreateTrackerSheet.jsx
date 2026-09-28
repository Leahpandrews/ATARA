import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { X, Plus, Trash2 } from "lucide-react";
import FolderIconPicker from "@/components/FolderIconPicker";
import SheetSelect from "@/components/SheetSelect";
import DictateButton from "@/components/DictateButton";

const COLORS = ["#747343", "#D7895A", "#E4B762", "#8A939F", "#c47a6a", "#a6841f"];

export default function CreateTrackerSheet({ onClose }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("📊");
  const [color, setColor] = useState(COLORS[0]);
  const [fields, setFields] = useState([{ name: "Value", type: "number", required: true }]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const addField = () => setFields((f) => [...f, { name: "", type: "text", required: true }]);
  const updateField = (i, patch) => setFields((f) => f.map((x, idx) => (idx === i ? { ...x, ...patch } : x)));
  const removeField = (i) => setFields((f) => f.filter((_, idx) => idx !== i));

  const handleSave = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Please enter a name");
      return;
    }
    const cleanFields = fields.map((f) => ({ ...f, name: f.name.trim() })).filter((f) => f.name);
    setSaving(true);
    try {
      await base44.entities.Tracker.create({ name: trimmed, emoji, color, fields: cleanFields });
      queryClient.invalidateQueries({ queryKey: ["trackers"] });
      onClose();
    } catch (e) {
      setError(e?.message || "Could not create tracker");
    }
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center px-4" onClick={onClose}>
      <div className="bg-card w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 max-h-[88vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-foreground">Set up a tracker</h3>
          <button onClick={onClose} className="w-9 h-9 flex items-center justify-center">
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>

        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Name</label>
        <div className="relative mb-4">
          <input
            autoFocus
            value={name}
            onChange={(e) => { setName(e.target.value); setError(""); }}
            placeholder="e.g. Water intake"
            className="w-full h-12 rounded-2xl bg-background border border-border/40 px-4 pr-11 text-sm outline-none focus:ring-1 focus:ring-primary"
          />
          <DictateButton value={name} onChange={(v) => { setName(v); setError(""); }} className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9" />
        </div>

        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Icon</label>
        <FolderIconPicker value={emoji} onChange={setEmoji} />

        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mt-4 mb-1.5 block">Color</label>
        <div className="flex gap-2 mb-4">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={`w-8 h-8 rounded-full transition-transform ${color === c ? "ring-2 ring-offset-2 ring-offset-card ring-foreground scale-110" : ""}`}
              style={{ background: c }}
              aria-label="Tracker color"
            />
          ))}
        </div>

        <div className="flex items-center justify-between mb-1">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Fields</label>
          <button onClick={addField} className="text-xs font-medium text-primary flex items-center gap-1">
            <Plus className="w-3.5 h-3.5" /> Add field
          </button>
        </div>
        <p className="text-xs text-muted-foreground/70 mb-2">A free-fill note is always included on every entry.</p>
        <div className="space-y-2">
          {fields.map((f, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                value={f.name}
                onChange={(e) => updateField(i, { name: e.target.value })}
                placeholder="Field name e.g. Glasses"
                className="flex-1 h-11 rounded-2xl bg-background border border-border/40 px-3 text-sm outline-none"
              />
              <SheetSelect
                value={f.type}
                onChange={(v) => updateField(i, { type: v })}
                options={[
                  { value: "text", label: "Text" },
                  { value: "number", label: "Number" },
                  { value: "scale", label: "Scale 1–5" },
                ]}
                triggerClassName="rounded-2xl bg-background border border-border/40 px-3 text-sm"
              />
              {fields.length > 1 && (
                <button onClick={() => removeField(i)} className="w-11 h-11 flex items-center justify-center text-muted-foreground/50 hover:text-destructive">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        {error && <p className="text-xs text-destructive mt-3">{error}</p>}

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 h-12 rounded-full border border-border/40 text-foreground font-semibold">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="flex-[2] h-12 rounded-full bg-primary text-primary-foreground font-semibold disabled:opacity-50">
            {saving ? "Saving..." : "Create tracker"}
          </button>
        </div>
      </div>
    </div>
  );
}