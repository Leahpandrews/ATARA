import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { Plus, Lock } from "lucide-react";
import { useCategories, useBrainDumps } from "@/hooks/useBrainData";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { DEFAULT_CATEGORIES } from "@/lib/defaultCategories";
import { categoryPalette } from "@/components/dashboard/brainMeta";
import FolderGraphic from "@/components/FolderGraphic";
import CreateCategoryModal from "@/components/categories/CreateCategoryModal";
import { useTrackers } from "@/hooks/useTrackerData";
import CreateTrackerSheet from "@/components/trackers/CreateTrackerSheet";
import { STANDARD_TRACKERS } from "@/lib/standardTrackers";
import { useEntitlements } from "@/hooks/useEntitlements";
import UpgradeSheet from "@/components/UpgradeSheet";

export default function Categories() {
  const { data: categories = [], isSuccess } = useCategories();
  const { data: dumps = [] } = useBrainDumps();
  const { data: trackers = [] } = useTrackers();

  const [aiName, setAiName] = useState("AI");
  const [userName, setUserName] = useState("you");
  const [showCreate, setShowCreate] = useState(false);
  const [showCreateTracker, setShowCreateTracker] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const { isPaid } = useEntitlements();

  const queryClient = useQueryClient();
  const seeded = useRef(false);

  useEffect(() => {
    base44.auth.me().then((me) => {
      setAiName(me?.ai_name || "AI");
      setUserName(me?.preferred_name || me?.full_name || (me?.email ? me.email.split("@")[0] : "you"));
    }).catch(() => {});
  }, []);

  // Seed the embedded starter categories the first time a user opens this page
  // with none yet, so the app always starts with a set list to work from.
  useEffect(() => {
    if (!isSuccess || seeded.current) return;
    // Seed any starter categories the user doesn't already have, so we never
    // create duplicates even if onboarding already created some.
    const existing = new Set(categories.map((c) => c.name.toLowerCase()));
    const toSeed = DEFAULT_CATEGORIES.filter(
      (c, i, arr) => !existing.has(c.name.toLowerCase()) && arr.findIndex((x) => x.name.toLowerCase() === c.name.toLowerCase()) === i
    );
    if (toSeed.length === 0) {
      seeded.current = true;
    } else {
      seeded.current = true;
      setSeeding(true);
      base44.entities.ThoughtCategory.bulkCreate(
        toSeed.map((c) => ({ name: c.name, emoji: c.emoji || "", count: 0 }))
      )
        .then(() => queryClient.invalidateQueries({ queryKey: ["thoughtCategories"] }))
        .catch(() => { seeded.current = false; })
        .finally(() => setSeeding(false));
    }
  }, [isSuccess, categories.length, queryClient]);

  const counts = (dumps || []).reduce((acc, d) => {
    if (d.category) acc[d.category] = (acc[d.category] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="min-h-screen pb-6">
      <div className="flex items-center justify-center px-5 h-14 mb-2">
        <h2 className="font-semibold text-foreground">Categories</h2>
      </div>

      <div className="px-5">
        <h1 className="text-2xl font-bold text-foreground mb-1">From scattered to settled</h1>
        <p className="text-sm text-muted-foreground mb-6">
          A place for every thought. Organized by '{aiName}', customized by {userName}
        </p>

        {seeding ? (
          <div className="p-6 rounded-3xl border border-dashed border-border/50 text-center">
            <p className="text-sm text-muted-foreground">Setting up your starter categories…</p>
          </div>
        ) : categories.length === 0 ? (
          <div className="p-6 rounded-3xl border border-dashed border-border/50 text-center">
            <p className="text-sm text-muted-foreground">No categories yet.</p>
            <p className="text-xs text-muted-foreground/70 mt-1">Add some to organize your thoughts.</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {categories.map((cat, i) => (
              <Link
                key={cat.id || cat.name}
                to={`/category/${encodeURIComponent(cat.name)}`}
                className="aspect-square p-4 rounded-3xl bg-card border border-border/30 shadow-sm flex flex-col justify-between cursor-pointer hover:shadow-md transition-shadow"
              >
                <FolderGraphic value={cat.emoji} tileClass="w-10 h-10 rounded-xl flex items-center justify-center" paletteClass={categoryPalette[i % categoryPalette.length]} iconClass="w-5 h-5" />
                <div>
                  <p className="font-semibold text-sm text-foreground truncate">{cat.name}</p>
                  <p className="text-xs text-muted-foreground">{counts[cat.name] || 0} items</p>
                </div>
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                if (!isPaid) {
                  setUpgradeOpen(true);
                  return;
                }
                setShowCreate(true);
              }}
              className="aspect-square p-4 rounded-3xl bg-muted/20 border border-dashed border-border/50 flex flex-col justify-between cursor-pointer hover:bg-muted/40 transition-colors text-left"
            >
              <div className="w-10 h-10 rounded-xl bg-muted/40 flex items-center justify-center">
                {isPaid ? <Plus className="w-5 h-5 text-muted-foreground" /> : <Lock className="w-4 h-4 text-muted-foreground" />}
              </div>
              <div>
                <p className="font-semibold text-sm text-muted-foreground">{isPaid ? "Add" : "Locked"}</p>
                <p className="text-xs text-muted-foreground/60">{isPaid ? "New category" : "Plus feature"}</p>
              </div>
            </button>
          </div>
        )}
      </div>

      <div className="px-5 mt-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-foreground">Trackers</h2>
          <button onClick={() => setShowCreateTracker(true)} className="text-xs font-medium text-primary">+ Set up a tracker</button>
        </div>
        <div className="flex flex-wrap gap-2">
          {STANDARD_TRACKERS.map((t) => (
            <Link
              key={t.id}
              to={`/track?tab=${t.id}`}
              className="px-3 py-2 rounded-2xl bg-card border border-border/30 text-sm font-medium text-foreground flex items-center gap-1.5 hover:bg-muted/40 transition-colors"
            >
              <span>{t.emoji}</span>{t.label}
            </Link>
          ))}
        </div>
        {trackers.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {trackers.map((t) => (
              <span key={t.id} className="px-3 py-2 rounded-2xl bg-muted/30 border border-border/30 text-sm font-medium text-foreground flex items-center gap-1.5">
                <span>{t.emoji || "📊"}</span>{t.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {showCreateTracker && <CreateTrackerSheet onClose={() => setShowCreateTracker(false)} />}

      {showCreate && <CreateCategoryModal onClose={() => setShowCreate(false)} />}
      <UpgradeSheet open={upgradeOpen} onClose={() => setUpgradeOpen(false)} feature="custom_folders" />
    </div>
  );
}