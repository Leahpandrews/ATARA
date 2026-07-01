import { Folder, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import SectionHeader from "./SectionHeader";
import { useCategories, useBrainDumps } from "@/hooks/useBrainData";

const palette = [
  "bg-navy-100",
  "bg-coral-100",
  "bg-mustard-100",
  "bg-green-100",
  "bg-blue-100",
  "bg-pink-100",
  "bg-purple-100",
];

export default function CategoryGrid() {
  const { data: categories = [] } = useCategories();
  const { data: dumps = [] } = useBrainDumps();

  const counts = (dumps || []).reduce((acc, d) => {
    if (d.category) acc[d.category] = (acc[d.category] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-3">
      <SectionHeader title="Your Categories" actionLabel="View all" />
      {categories.length === 0 ? (
        <div className="mx-5 p-6 rounded-3xl border border-dashed border-border/50 text-center">
          <p className="text-sm text-muted-foreground">No categories yet.</p>
          <p className="text-xs text-muted-foreground/70 mt-1">Add some to organize your thoughts.</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3 px-5">
          {categories.map((cat, i) => (
            <Link
              key={cat.id || cat.name}
              to={`/category/${encodeURIComponent(cat.name)}`}
              className="aspect-square p-3 rounded-3xl bg-card border border-border/30 shadow-sm flex flex-col justify-between cursor-pointer hover:shadow-md transition-shadow"
            >
              <div className={`w-9 h-9 rounded-xl ${palette[i % palette.length]} flex items-center justify-center`}>
                {cat.emoji ? (
                  <span className="text-lg leading-none">{cat.emoji}</span>
                ) : (
                  <Folder className="w-5 h-5 text-muted-foreground" />
                )}
              </div>
              <div>
                <p className="font-semibold text-xs text-foreground truncate">{cat.name}</p>
                <p className="text-[10px] text-muted-foreground">{counts[cat.name] || 0} items</p>
              </div>
            </Link>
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
      )}
    </div>
  );
}