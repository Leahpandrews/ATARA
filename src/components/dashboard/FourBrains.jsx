import { useState } from "react";
import { Lightbulb, CheckCircle, Heart, Activity } from "lucide-react";
import { useBrainDumps } from "@/hooks/useBrainData";
import { Link } from "react-router-dom";

const brains = [
  { icon: Lightbulb, label: "THINK", color: "text-[#8A939F]", bg: "bg-[#8A939F]/20", desc: "Ideas, brainstorming, creative inspiration" },
  { icon: CheckCircle, label: "DO", color: "text-[#747343]", bg: "bg-[#747343]/20", desc: "Reminders, tasks, lists, schedules" },
  { icon: Heart, label: "REMEMBER", color: "text-[#D7895A]", bg: "bg-[#D7895A]/20", desc: "Memories, milestones, life moments" },
  { icon: Activity, label: "TRACK", color: "text-[#E4B762]", bg: "bg-[#E4B762]/20", desc: "Things you're tracking over time — mood, habits, fitness, symptoms" },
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
        <h2 className="text-lg font-bold text-foreground">A Place for Every Thought</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Every thought settles into one of these four places</p>
      </div>
      <div className="grid grid-cols-2 gap-3 px-5">
        {brains.map((brain) => {
          const card = (
            <>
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
            </>
          );
          if (brain.label === "TRACK") {
            return (
              <Link
                key={brain.label}
                to="/track"
                className="block p-4 rounded-3xl bg-card border border-border/30 shadow-sm cursor-pointer hover:shadow-md transition-all"
              >
                {card}
              </Link>
            );
          }
          return (
            <div
              key={brain.label}
              onClick={() => setExpanded(expanded === brain.label ? null : brain.label)}
              className="p-4 rounded-3xl bg-card border border-border/30 shadow-sm cursor-pointer hover:shadow-md transition-all"
            >
              {card}
            </div>
          );
        })}
      </div>
    </div>
  );
}