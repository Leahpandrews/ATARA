import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, Plus, Check } from "lucide-react";
import OnboardingActions from "./OnboardingActions";
import FolderGraphic from "@/components/FolderGraphic";
import FolderIconPicker from "@/components/FolderIconPicker";
import DictateButton from "@/components/DictateButton";

const MAX = 20;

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
            className="p-3 rounded-2xl bg-card border border-border/40"
          >
            <div className="flex items-center gap-2">
              <FolderGraphic
                value={f.emoji}
                tileClass="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                emojiClass="text-lg leading-none"
                iconClass="w-4 h-4"
              />
              {editingIndex === i ? (
                <>
                  <div className="relative flex-1">
                    <Input
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && saveEdit()}
                      className="h-9 pr-10"
                      autoFocus
                    />
                    <DictateButton value={draft} onChange={setDraft} className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8" />
                  </div>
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
            {editingIndex === i && (
              <div className="mt-3 pt-3 border-t border-border/30">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                  Choose an image
                </p>
                <FolderIconPicker
                  value={f.emoji}
                  onChange={(v) => {
                    const next = [...folders];
                    next[i] = { ...next[i], emoji: v };
                    setFolders(next);
                  }}
                />
              </div>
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
          {folders.length >= MAX ? "Maximum 20 categories" : "Add a category"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
        I'll automatically file each thought into the right place and category —
        no need for you to choose.
      </p>
      <div className="flex-1" />
      <OnboardingActions onContinue={onNext} onSkip={onSkip} />
    </div>
  );
}