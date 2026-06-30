import { Plane, Utensils, Mic, Briefcase, Home, Plus } from "lucide-react";
import SectionHeader from "./SectionHeader";

const categories = [
  { name: "Travel", icon: Plane, bg: "bg-navy-100", color: "text-navy-600", count: 18 },
  { name: "Recipes", icon: Utensils, bg: "bg-coral-100", color: "text-coral-600", count: 7 },
  { name: "Podcast", icon: Mic, bg: "bg-mustard-100", color: "text-mustard-600", count: 12 },
  { name: "Work", icon: Briefcase, bg: "bg-mustard-100", color: "text-mustard-600", count: 25 },
  { name: "Home", icon: Home, bg: "bg-navy-100", color: "text-navy-600", count: 9 },
];

export default function CategoryGrid() {
  return (
    <div className="space-y-3">
      <SectionHeader title="Your Categories" actionLabel="View all" />
      <div className="grid grid-cols-3 gap-3 px-5">
        {categories.map((cat) => (
          <div key={cat.name} className="aspect-square p-3 rounded-3xl bg-card border border-border/30 shadow-sm flex flex-col justify-between cursor-pointer hover:shadow-md transition-shadow">
            <div className={`w-9 h-9 rounded-xl ${cat.bg} flex items-center justify-center`}>
              <cat.icon className={`w-5 h-5 ${cat.color}`} />
            </div>
            <div>
              <p className="font-semibold text-xs text-foreground">{cat.name}</p>
              <p className="text-[10px] text-muted-foreground">{cat.count} items</p>
            </div>
          </div>
        ))}
        <div className="aspect-square p-3 rounded-3xl bg-muted/20 border border-dashed border-border/50 flex flex-col justify-between cursor-pointer hover:bg-muted/40 transition-colors">
          <div className="w-9 h-9 rounded-xl bg-muted/40 flex items-center justify-center">
            <Plus className="w-5 h-5 text-muted-foreground" />
          </div>
          <div>
            <p className="font-semibold text-xs text-muted-foreground">Add</p>
            <p className="text-[10px] text-muted-foreground/60">New category</p>
          </div>
        </div>
      </div>
    </div>
  );
}