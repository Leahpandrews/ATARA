import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { X } from "lucide-react";
import FolderIconPicker from "@/components/FolderIconPicker";

const BRAIN_TYPES = [
  { value: "THINK", label: "Think" },
  { value: "DO", label: "Do" },
  { value: "REMEMBER", label: "Remember" },
  { value: "CONNECT", label: "Connect" },
];

export default function CreateCategoryModal({ onClose }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("📁");
  const [brainType, setBrainType] = useState("THINK");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Please enter a name");
      return;
    }
    setSaving(true);
    try {
      await base44.entities.ThoughtCategory.create({
        name: trimmed,
        emoji,
        brain_type: brainType,
      });
      queryClient.invalidateQueries({ queryKey: ["thoughtCategories"] });
      onClose();
    } catch (e) {
      setError(e?.message || "Could not create category");
    }
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center px-4" onClick={onClose}>
      <div
        className="bg-card w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-foreground">New category</h3>
          <button onClick={onClose} className="w-9 h-9 flex items-center justify-center">
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>

        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">
          Name
        </label>
        <input
          autoFocus
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError("");
          }}
          placeholder="e.g. Reading list"
          className="w-full h-12 rounded-2xl bg-background border border-border/40 px-4 text-sm outline-none focus:ring-1 focus:ring-primary"
        />

        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mt-4 mb-1.5 block">
          Icon
        </label>
        <FolderIconPicker value={emoji} onChange={setEmoji} />

        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mt-4 mb-1.5 block">
          Brain type
        </label>
        <div className="flex gap-2">
          {BRAIN_TYPES.map((bt) => (
            <button
              key={bt.value}
              type="button"
              onClick={() => setBrainType(bt.value)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                brainType === bt.value ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
              }`}
            >
              {bt.label}
            </button>
          ))}
        </div>

        {error && <p className="text-xs text-destructive mt-3">{error}</p>}

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 h-12 rounded-full border border-border/40 text-foreground font-semibold"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-[2] h-12 rounded-full bg-primary text-primary-foreground font-semibold disabled:opacity-50"
          >
            {saving ? "Creating..." : "Create category"}
          </button>
        </div>
      </div>
    </div>
  );
}