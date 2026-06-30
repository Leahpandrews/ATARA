import { Palmtree, Mic, Gift, Lightbulb } from "lucide-react";
import SectionHeader from "./SectionHeader";

const dumps = [
  { title: "Vacation Ideas", time: "2h ago", count: "23 items", icon: Palmtree, bg: "bg-green-100", color: "text-green-600" },
  { title: "Podcast Episode", time: "5h ago", count: "8 items", icon: Mic, bg: "bg-mustard-100", color: "text-mustard-600" },
  { title: "Birthday Gifts", time: "Yesterday", count: "12 items", icon: Gift, bg: "bg-coral-100", color: "text-coral-600" },
  { title: "Business Idea", time: "2d ago", count: "5 items", icon: Lightbulb, bg: "bg-mustard-100", color: "text-mustard-600" },
];

export default function RecentDumps() {
  return (
    <div className="space-y-3">
      <SectionHeader title="Recent Brain Dumps" actionLabel="View all" />
      <div className="flex gap-3 overflow-x-auto no-scrollbar px-5 pb-1">
        {dumps.map((dump) => (
          <div key={dump.title} className="shrink-0 w-36 p-4 rounded-3xl border border-border/30 shadow-sm cursor-pointer hover:shadow-md transition-shadow">
            <div className={`w-10 h-10 rounded-xl ${dump.bg} flex items-center justify-center mb-3`}>
              <dump.icon className={`w-5 h-5 ${dump.color}`} />
            </div>
            <h4 className="font-semibold text-sm text-foreground">{dump.title}</h4>
            <p className="text-xs text-muted-foreground mt-0.5">{dump.time}</p>
            <span className="inline-block mt-2 px-2.5 py-1 bg-muted/60 rounded-full text-xs font-medium text-muted-foreground">
              {dump.count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}