import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, Plus, Check } from "lucide-react";
import OnboardingActions from "./OnboardingActions";

const MAX = 15;

export default function StepFolders({ folders, setFolders, onNext, onSkip }) {
  const [editingIndex, setEditingIndex] = useState(null);
  const [draft, setDraft] = useState("");

  const startEdit = (i) => {
    setEditingIndex(i);
    setDraft(folders[i].name);
  };

  const saveEdit = () => {
    if (editingIndex == null) return;
    const next = [...folders];
    next[editingIndex] = {
      ...next[editingIndex],
      name: draft.trim() || next[editingIndex].name,
    };
    setFolders(next);
    setEditingIndex(null);
  };

  const remove = (i) => setFolders(folders.filter((_, idx) => idx !== i));

  const add = () => {
    if (folders.length >= MAX) return;
    const idx = folders.length;
    setFolders([...folders, { name: "New category", emoji: "📁" }]);
    setEditingIndex(idx);
    setDraft("New category");
  };

  return (
    <div className="flex flex-col h-full">
      <div className="space-y-2">
        {folders.map((f, i) => (
          <div
            key={i}
            className="flex items-center gap-2 p-3 rounded-2xl bg-card border border-border/40"
          >
            <span className="text-lg shrink-0">{f.emoji}</span>
            {editingIndex === i ? (
              <>
                <Input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && saveEdit()}
                  className="h-9"
                  autoFocus
                />
                <Button size="icon" variant="ghost" onClick={saveEdit} type="button">
                  <Check className="w-4 h-4 text-primary" />
                </Button>
              </>
            ) : (
              <>
                <span className="flex-1 text-sm font-medium text-foreground">
                  {f.name}
                </span>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => startEdit(i)}
                  type="button"
                >
                  <Pencil className="w-4 h-4 text-muted-foreground" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => remove(i)}
                  type="button"
                >
                  <Trash2 className="w-4 h-4 text-muted-foreground" />
                </Button>
              </>
            )}
          </div>
        ))}
        <Button
          variant="outline"
          className="w-full h-12 rounded-2xl border-dashed"
          onClick={add}
          disabled={folders.length >= MAX}
          type="button"
        >
          <Plus className="w-4 h-4 mr-2" />
          {folders.length >= MAX ? "Maximum 15 categories" : "Add a category"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
        I'll automatically file each thought into the right brain and category —
        no need for you to choose.
      </p>
      <div className="flex-1" />
      <OnboardingActions onContinue={onNext} onSkip={onSkip} />
    </div>
  );
}