import moment from "moment";
import { Link, useNavigate } from "react-router-dom";
import SectionHeader from "./SectionHeader";
import { useBrainDumps } from "@/hooks/useBrainData";
import { getBrainMeta } from "./brainMeta";

export default function RecentDumps() {
  const { data: dumps = [], isLoading } = useBrainDumps();
  const navigate = useNavigate();
  const recent = (dumps || []).slice(0, 8);

  return (
    <div className="space-y-3">
      <SectionHeader title="Thoughts, Ideas, Life. All in one place." actionLabel="View all" onAction={() => navigate("/search")} />
      {isLoading ? (
        <div className="flex gap-3 overflow-x-auto px-5 pb-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="shrink-0 w-36 h-28 rounded-3xl bg-muted/40 animate-pulse" />
          ))}
        </div>
      ) : recent.length === 0 ? (
        <div className="mx-5 p-6 rounded-3xl border border-dashed border-border/50 text-center">
          <p className="text-sm text-muted-foreground">No thoughts captured yet.</p>
          <Link to="/capture" className="text-sm text-primary font-medium mt-1 inline-block">
            Dump your first thought →
          </Link>
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto px-5 pb-2">
          {recent.map((dump) => {
            const meta = getBrainMeta(dump.brain_type);
            const Icon = meta.icon;
            return (
              <Link
                key={dump.id}
                to={`/thought/${dump.id}`}
                className="shrink-0 w-36 p-4 rounded-3xl border border-border/30 shadow-sm cursor-pointer hover:shadow-md transition-shadow bg-card block"
              >
                <div className={`w-10 h-10 rounded-xl ${meta.bg} flex items-center justify-center mb-3`}>
                  <Icon className={`w-5 h-5 ${meta.color}`} />
                </div>
                <h4 className="font-semibold text-sm text-foreground line-clamp-2">{dump.title || "Untitled"}</h4>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {dump.created_date ? moment(dump.created_date).fromNow() : ""}
                </p>
                {dump.category && (
                  <span className="inline-block mt-2 px-2.5 py-1 bg-muted/60 rounded-full text-xs font-medium text-muted-foreground">
                    {dump.category}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}