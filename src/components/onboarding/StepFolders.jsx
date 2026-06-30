import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, Plus, Check } from "lucide-react";
import OnboardingActions from "./OnboardingActions";

const MAX = 15;

const BRAINS = [
  { type: "THINK", label: "Think", badge: "bg-primary/10 text-primary" },
  { type: "DO", label: "Do", badge: "bg-navy-100 text-navy-600" },
  { type: "REMEMBER", label: "Remember", badge: "bg-coral-100 text-coral-600" },
  { type: "CONNECT", label: "Connect", badge: "bg-mustard-100 text-mustard-600" },
];

const brainBadge = (type) =>
  (BRAINS.find((b) => b.type === type) || BRAINS[0]).badge;
const brainLabel = (type) =>
  (BRAINS.find((b) => b.type === type) || BRAINS[0]).label;

export default function StepFolders({ folders, setFolders, onNext, onSkip }) {
  const [editingIndex, setEditingIndex] = useState(null);
  const [draft, setDraft] = useState("");
  const [draftBrain, setDraftBrain] = useState("DO");

  const startEdit = (i) => {
    setEditingIndex(i);
    setDraft(folders[i].name);
    setDraftBrain(folders[i].brain_type || "DO");
  };

  const saveEdit = () => {
    if (editingIndex == null) return;
    const next = [...folders];
    next[editingIndex] = {
      ...next[editingIndex],
      name: draft.trim() || next[editingIndex].name,
      brain_type: draftBrain,
    };
    setFolders(next);
    setEditingIndex(null);
  };

  const remove = (i) => setFolders(folders.filter((_, idx) => idx !== i));

  const add = () => {
    if (folders.length >= MAX) return;
    const idx = folders.length;
    setFolders([
      ...folders,
      { name: "New category", emoji: "📁", brain_type: "DO" },
    ]);
    setEditingIndex(idx);
    setDraft("New category");
    setDraftBrain("DO");
  };

  return (
    <div className="flex flex-col h-full">
      <div className="space-y-2">
        {folders.map((f, i) => (
          <div
            key={i}
            className="p-3 rounded-2xl bg-card border border-border/40"
          >
            {editingIndex === i ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg shrink-0">{f.emoji}</span>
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
                </div>
                <div className="flex flex-wrap gap-1.5 pl-8">
                  {BRAINS.map((b) => (
                    <button
                      key={b.type}
                      type="button"
                      onClick={() => setDraftBrain(b.type)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                        draftBrain === b.type
                          ? `${b.badge} border-transparent`
                          : "bg-muted text-muted-foreground border-transparent"
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-lg shrink-0">{f.emoji}</span>
                <span className="flex-1 text-sm font-medium text-foreground">
                  {f.name}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${brainBadge(
                    f.brain_type
                  )}`}
                >
                  {brainLabel(f.brain_type)}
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
          {folders.length >= MAX ? "Maximum 15 categories" : "Add a category"}
        </Button>
      </div>
      <div className="flex-1" />
      <OnboardingActions onContinue={onNext} onSkip={onSkip} />
    </div>
  );
}