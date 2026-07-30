import { Link, useParams, Navigate } from "react-router-dom";
import BackButton from "@/components/BackButton";
import { useBrainDumps } from "@/hooks/useBrainData";
import { getBrainMeta } from "@/components/dashboard/brainMeta";
import moment from "moment";

const BRAINS = {
  THINK: { desc: "Ideas, brainstorming, creative inspiration" },
  DO: { desc: "Reminders, tasks, lists, schedules" },
  REMEMBER: { desc: "Memories, milestones, life moments" },
};

export default function BrainView() {
  const { type } = useParams();
  const brainType = (type || "").toUpperCase();
  const brain = BRAINS[brainType];
  const { data: dumps = [], isLoading } = useBrainDumps();
  const meta = getBrainMeta(brainType);
  const Icon = meta.icon;

  if (!brain) {
    return <Navigate to="/home" replace />;
  }

  const items = (dumps || []).filter((d) => d.brain_type === brainType);

  return (
    <div className="min-h-screen pb-28">
      <div className="flex items-center gap-3 px-5 h-14 mb-2">
        <BackButton />
        <h1 className="text-lg font-bold text-foreground">{meta.label}</h1>
      </div>

      <div className="px-5 space-y-6">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-2xl ${meta.bg} flex items-center justify-center shrink-0`}>
            <Icon className={`w-6 h-6 ${meta.color}`} />
          </div>
          <p className="text-sm text-muted-foreground">{brain.desc}</p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 px-1">
            <Icon className={`w-4 h-4 ${meta.color}`} />
            <h3 className="text-sm font-bold text-foreground">Your {meta.label.toLowerCase()} thoughts</h3>
            <span className="text-xs text-muted-foreground">· {items.length}</span>
          </div>
          {isLoading ? (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-16 rounded-2xl bg-muted/40 animate-pulse" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="p-6 rounded-3xl border border-dashed border-border/50 text-center">
              <p className="text-sm text-muted-foreground">No {meta.label.toLowerCase()} thoughts yet.</p>
              <Link to="/capture" className="text-sm text-primary font-medium mt-1 inline-block">
                Capture one →
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {items.map((d) => (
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
                      {d.category ? d.category + " · " : ""}
                      {d.created_date ? moment(d.created_date).fromNow() : ""}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}