import { useState } from "react";
import { Lightbulb, CheckCircle, Heart, Link2 } from "lucide-react";
import { useBrainDumps } from "@/hooks/useBrainData";

const brains = [
  { icon: Lightbulb, label: "THINK", color: "text-brain-think", bg: "bg-brain-think/20", desc: "Ideas, brainstorming, creative inspiration" },
  { icon: CheckCircle, label: "DO", color: "text-brain-do", bg: "bg-brain-do/20", desc: "Reminders, tasks, lists, schedules" },
  { icon: Heart, label: "REMEMBER", color: "text-brain-remember", bg: "bg-brain-remember/20", desc: "Memories, milestones, life moments" },
  { icon: Link2, label: "CONNECT", color: "text-brain-connect", bg: "bg-brain-connect/20", desc: "AI finds patterns across everything" },
];

export default function FourBrains() {
  const [expanded, setExpanded] = useState(null);
  const { data: dumps = [] } = useBrainDumps();

  const counts = brains.reduce((acc, b) => {
    acc[b.label] = (dumps || []).filter((d) => d.brain_type === b.label).length;
    return acc;
  }, {});

  return (
    <div className="space-y-3">
      <div className="px-5">
        <h2 className="text-lg font-bold text-foreground">Your Four Brains</h2>
        <p className="text-sm text-muted-foreground mt-0.5">AI sorts everything into these four</p>
      </div>
      <div className="grid grid-cols-2 gap-3 px-5">
        {brains.map((brain) => (
          <div
            key={brain.label}
            onClick={() => setExpanded(expanded === brain.label ? null : brain.label)}
            className="p-4 rounded-3xl bg-card border border-border/30 shadow-sm cursor-pointer hover:shadow-md transition-all"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl ${brain.bg} flex items-center justify-center`}>
                <brain.icon className={`w-5 h-5 ${brain.color}`} />
              </div>
              <span className="text-xs font-medium text-muted-foreground">{counts[brain.label] ?? 0}</span>
            </div>
            <h3 className="font-bold text-sm text-foreground">{brain.label}</h3>
            {expanded === brain.label ? (
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{brain.desc}</p>
            ) : (
              <p className="text-xs text-muted-foreground mt-1 truncate">{brain.desc}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}