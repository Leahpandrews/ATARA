import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Pencil, Lock } from "lucide-react";
import moment from "moment";
import { useBrainDumps, useCategories } from "@/hooks/useBrainData";
import { getBrainMeta } from "@/components/dashboard/brainMeta";
import CreateCategoryModal from "@/components/categories/CreateCategoryModal";
import { useEntitlements } from "@/hooks/useEntitlements";
import UpgradeSheet from "@/components/UpgradeSheet";

export default function CategoryView() {
  const { name } = useParams();
  const navigate = useNavigate();
  const { data: dumps = [], isLoading } = useBrainDumps();
  const { data: categories = [] } = useCategories();
  const [showEdit, setShowEdit] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const { isPaid } = useEntitlements();
  const items = (dumps || []).filter((d) => d.category === name);
  const category = (categories || []).find((c) => c.name === name);

  return (
    <div className="min-h-screen pb-6">
      <div className="flex items-center justify-between px-5 h-14 mb-2">
        <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center">
          <ArrowLeft className="w-6 h-6 text-foreground" />
        </button>
        <h2 className="font-semibold text-foreground">{name}</h2>
        {category ? (
          <button
            onClick={() => {
              if (!isPaid) {
                setUpgradeOpen(true);
                return;
              }
              setShowEdit(true);
            }}
            className="w-10 h-10 flex items-center justify-center"
            aria-label={isPaid ? "Edit category" : "Unlock category editing"}
          >
            {isPaid ? <Pencil className="w-5 h-5 text-foreground" /> : <Lock className="w-4 h-4 text-muted-foreground" />}
            </button>
        ) : (
          <div className="w-10" />
        )}
      </div>

      <div className="px-5">
        <h1 className="text-2xl font-bold text-foreground mb-1">{name}</h1>
        <p className="text-sm text-muted-foreground mb-6">
          {items.length} {items.length === 1 ? "thought" : "thoughts"}
        </p>

        {isLoading ? (
          <div className="space-y-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-16 rounded-2xl bg-muted/40 animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-6 rounded-3xl border border-dashed border-border/50 text-center">
            <p className="text-sm text-muted-foreground">No thoughts in this category yet.</p>
            <Link to="/capture" className="text-sm text-primary font-medium mt-1 inline-block">
              Capture one →
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((d) => {
              const meta = getBrainMeta(d.brain_type);
              const Icon = meta.icon;
              return (
                <Link
                  key={d.id}
                  to={`/thought/${d.id}`}
                  className="flex items-center gap-3 p-4 rounded-2xl bg-card border border-border/30 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className={`w-10 h-10 rounded-xl ${meta.bg} flex items-center justify-center shrink-0`}>
                    <Icon className={`w-5 h-5 ${meta.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-foreground truncate">{d.title || "Untitled"}</p>
                    <p className="text-xs text-muted-foreground">
                      {meta.label} · {d.created_date ? moment(d.created_date).fromNow() : ""}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {showEdit && category && (
        <CreateCategoryModal
          category={category}
          onClose={(deleted) => {
            setShowEdit(false);
            if (deleted) navigate("/categories");
          }}
        />
      )}
      <UpgradeSheet open={upgradeOpen} onClose={() => setUpgradeOpen(false)} feature="custom_folders" />
    </div>
  );
}