import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Check, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCategories } from "@/hooks/useBrainData";
import FolderGraphic from "@/components/FolderGraphic";
import FolderIconPicker from "@/components/FolderIconPicker";
import DictateButton from "@/components/DictateButton";
import { categoryPalette } from "@/components/dashboard/brainMeta";

const MAX = 15;

export default function CategoriesSection() {
  const { data: categories = [] } = useCategories();
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState(null);
  const [draftName, setDraftName] = useState("");
  const [draftEmoji, setDraftEmoji] = useState("");
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmoji, setNewEmoji] = useState("📁");
  const [busy, setBusy] = useState(false);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["thoughtCategories"] });

  const startEdit = (cat) => {
    setEditingId(cat.id);
    setDraftName(cat.name);
    setDraftEmoji(cat.emoji || "📁");
    setAdding(false);
  };

  const saveEdit = async () => {
    if (editingId == null) return;
    setBusy(true);
    try {
      await base44.entities.ThoughtCategory.update(editingId, {
        name: draftName.trim() || "Untitled",
        emoji: draftEmoji,
      });
      await invalidate();
      setEditingId(null);
    } catch (e) {}
    setBusy(false);
  };

  const remove = async (id) => {
    setBusy(true);
    try {
      await base44.entities.ThoughtCategory.delete(id);
      await invalidate();
    } catch (e) {}
    setBusy(false);
  };

  const add = async () => {
    if (!newName.trim()) return;
    setBusy(true);
    try {
      await base44.entities.ThoughtCategory.create({
        name: newName.trim(),
        emoji: newEmoji,
        count: 0,
      });
      await invalidate();
      setNewName("");
      setNewEmoji("📁");
      setAdding(false);
    } catch (e) {}
    setBusy(false);
  };

  return (
    <div className="space-y-2">
      {categories.map((cat, i) => (
        <div key={cat.id} className="p-3 rounded-2xl bg-card border border-border/40">
          <div className="flex items-center gap-2">
            <FolderGraphic
              value={cat.emoji}
              tileClass="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              paletteClass={categoryPalette[i % categoryPalette.length]}
              emojiClass="text-lg leading-none"
              iconClass="w-4 h-4"
            />
            {editingId === cat.id ? (
              <>
                <div className="relative flex-1">
                  <Input
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && saveEdit()}
                    className="h-9 pr-10"
                    autoFocus
                  />
                  <DictateButton value={draftName} onChange={setDraftName} className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8" />
                </div>
                <Button size="icon" variant="ghost" onClick={saveEdit} disabled={busy} type="button">
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4 text-primary" />}
                </Button>
              </>
            ) : (
              <>
                <span className="flex-1 text-sm font-medium text-foreground">{cat.name}</span>
                <Button size="icon" variant="ghost" onClick={() => startEdit(cat)} type="button">
                  <Pencil className="w-4 h-4 text-muted-foreground" />
                </Button>
                <Button size="icon" variant="ghost" onClick={() => remove(cat.id)} disabled={busy} type="button">
                  <Trash2 className="w-4 h-4 text-muted-foreground" />
                </Button>
              </>
            )}
          </div>
          {editingId === cat.id && (
            <div className="mt-3 pt-3 border-t border-border/30">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide mb-2">Choose an image</p>
              <FolderIconPicker value={draftEmoji} onChange={setDraftEmoji} />
            </div>
          )}
        </div>
      ))}

      {adding ? (
        <div className="p-3 rounded-2xl bg-card border border-border/40">
          <div className="flex items-center gap-2">
            <FolderGraphic
              value={newEmoji}
              tileClass="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              paletteClass="bg-muted"
              emojiClass="text-lg leading-none"
              iconClass="w-4 h-4"
            />
            <div className="relative flex-1">
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && add()}
                placeholder="Category name"
                className="h-9 pr-10"
                autoFocus
              />
              <DictateButton value={newName} onChange={setNewName} className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8" />
            </div>
            <Button size="icon" variant="ghost" onClick={add} disabled={busy} type="button">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4 text-primary" />}
            </Button>
          </div>
          <div className="mt-3 pt-3 border-t border-border/30">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide mb-2">Choose an image</p>
            <FolderIconPicker value={newEmoji} onChange={setNewEmoji} />
          </div>
        </div>
      ) : (
        <Button
          variant="outline"
          className="w-full h-12 rounded-2xl border-dashed"
          onClick={() => setAdding(true)}
          disabled={categories.length >= MAX || busy}
          type="button"
        >
          <Plus className="w-4 h-4 mr-2" />
          {categories.length >= MAX ? "Maximum 15 categories" : "Add a category"}
        </Button>
      )}
    </div>
  );
}