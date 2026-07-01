import { Link } from "react-router-dom";
import { ArrowLeft, Plus, Folder } from "lucide-react";
import { useCategories, useBrainDumps } from "@/hooks/useBrainData";
import { categoryPalette } from "@/components/dashboard/brainMeta";

export default function Categories() {
  const { data: categories = [] } = useCategories();
  const { data: dumps = [] } = useBrainDumps();

  const counts = (dumps || []).reduce((acc, d) => {
    if (d.category) acc[d.category] = (acc[d.category] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="min-h-screen pb-6">
      <div className="flex items-center justify-between px-5 h-14 mb-2">
        <Link to="/">
          <ArrowLeft className="w-6 h-6 text-foreground" />
        </Link>
        <h2 className="font-semibold text-foreground">Categories</h2>
        <div className="w-6" />
      </div>

      <div className="px-5">
        <h1 className="text-2xl font-bold text-foreground mb-1">Your Brain is organized!</h1>
        <p className="text-sm text-muted-foreground mb-6">
          Here's where your thoughts live. Organized by AI, customized by you
        </p>

        {categories.length === 0 ? (
          <div className="p-6 rounded-3xl border border-dashed border-border/50 text-center">
            <p className="text-sm text-muted-foreground">No categories yet.</p>
            <p className="text-xs text-muted-foreground/70 mt-1">Add some to organize your thoughts.</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {categories.map((cat, i) => (
              <Link
                key={cat.id || cat.name}
                to={`/category/${encodeURIComponent(cat.name)}`}
                className="aspect-square p-4 rounded-3xl bg-card border border-border/30 shadow-sm flex flex-col justify-between cursor-pointer hover:shadow-md transition-shadow"
              >
                <div className={`w-10 h-10 rounded-xl ${categoryPalette[i % categoryPalette.length]} flex items-center justify-center`}>
                  {cat.emoji ? (
                    <span className="text-lg leading-none">{cat.emoji}</span>
                  ) : (
                    <Folder className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <p className="font-semibold text-sm text-foreground truncate">{cat.name}</p>
                  <p className="text-xs text-muted-foreground">{counts[cat.name] || 0} items</p>
                </div>
              </Link>
            ))}
            <div className="aspect-square p-4 rounded-3xl bg-muted/20 border border-dashed border-border/50 flex flex-col justify-between cursor-pointer hover:bg-muted/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-muted/40 flex items-center justify-center">
                <Plus className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <p className="font-semibold text-sm text-muted-foreground">Add</p>
                <p className="text-xs text-muted-foreground/60">New category</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}