import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { X, Trash2 } from "lucide-react";
import FolderIconPicker from "@/components/FolderIconPicker";
import DictateButton from "@/components/DictateButton";

/**
 * Create or edit a category.
 * Pass `category` to edit an existing one; omit it to create a new one.
 */
export default function CreateCategoryModal({ onClose, category }) {
  const queryClient = useQueryClient();
  const isEdit = !!category;

  const [name, setName] = useState(category?.name || "");
  const [emoji, setEmoji] = useState(category?.emoji || "📁");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Please enter a name");
      return;
    }
    setSaving(true);
    try {
      if (isEdit) {
        await base44.entities.ThoughtCategory.update(category.id, {
          name: trimmed,
          emoji,
        });
      } else {
        await base44.entities.ThoughtCategory.create({ name: trimmed, emoji });
      }
      queryClient.invalidateQueries({ queryKey: ["thoughtCategories"] });
      onClose();
    } catch (e) {
      setError(e?.message || "Could not save category");
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await base44.entities.ThoughtCategory.delete(category.id);
      queryClient.invalidateQueries({ queryKey: ["thoughtCategories"] });
      onClose(true);
    } catch (e) {
      setError(e?.message || "Could not delete category");
    }
    setDeleting(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center px-4" onClick={onClose}>
      <div
        className="bg-card w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-foreground">
            {isEdit ? "Edit category" : "New category"}
          </h3>
          <button onClick={onClose} className="w-9 h-9 flex items-center justify-center">
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>

        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">
          Name
        </label>
        <div className="relative">
          <input
            autoFocus
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            placeholder="e.g. Reading list"
            className="w-full h-12 rounded-2xl bg-background border border-border/40 px-4 pr-11 text-sm outline-none focus:ring-1 focus:ring-primary"
          />
          <DictateButton value={name} onChange={(v) => { setName(v); setError(""); }} className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9" />
        </div>

        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mt-4 mb-1.5 block">
          Icon
        </label>
        <FolderIconPicker value={emoji} onChange={setEmoji} />

        {error && <p className="text-xs text-destructive mt-3">{error}</p>}

        <div className="flex gap-3 mt-6">
          {isEdit && (
            <button
              onClick={() => setConfirmDelete(true)}
              className="h-12 px-4 rounded-full border border-destructive/40 text-destructive font-semibold flex items-center justify-center"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          )}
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
            {saving ? "Saving..." : isEdit ? "Save" : "Create category"}
          </button>
        </div>
      </div>

      {confirmDelete && (
        <div
          className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center px-6"
          onClick={() => setConfirmDelete(false)}
        >
          <div className="bg-card rounded-3xl p-6 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-foreground">Delete this category?</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Thoughts in this category stay, but lose their category label.
            </p>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setConfirmDelete(false)}
                className="flex-1 h-12 rounded-full border border-border/40 text-foreground font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 h-12 rounded-full bg-destructive text-destructive-foreground font-semibold disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}