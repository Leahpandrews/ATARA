import { Link } from "react-router-dom";
import { Smile, Activity, Repeat } from "lucide-react";
import SectionHeader from "./SectionHeader";

export default function TrackersCard() {
  const items = [
    { label: "Mood", icon: Smile, color: "text-[#E4B762]", bg: "bg-[#E4B762]/20" },
    { label: "Symptoms", icon: Activity, color: "text-[#D7895A]", bg: "bg-[#D7895A]/20" },
    { label: "Habits", icon: Repeat, color: "text-[#747343]", bg: "bg-[#747343]/20" },
  ];
  return (
    <div className="space-y-3">
      <SectionHeader title="Trackers" actionLabel="Open" actionTo="/trackers" />
      <div className="grid grid-cols-3 gap-3 px-5">
        {items.map((item) => (
          <Link
            key={item.label}
            to="/trackers"
            className="p-4 rounded-3xl bg-card border border-border/30 shadow-sm flex flex-col items-center gap-2 hover:shadow-md transition-shadow"
          >
            <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center`}>
              <item.icon className={`w-5 h-5 ${item.color}`} />
            </div>
            <span className="text-xs font-semibold text-foreground">{item.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}