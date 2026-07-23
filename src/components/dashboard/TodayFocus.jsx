import { Target, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import SectionHeader from "./SectionHeader";
import { useBrainDumps } from "@/hooks/useBrainData";

export default function TodayFocus() {
  const { data: dumps = [], isLoading } = useBrainDumps();
  const focus = (dumps || []).filter((d) => d.brain_type === "DO").slice(0, 3);

  return (
    <div className="space-y-3">
      <SectionHeader title="Today's Focus" actionLabel="Review" actionTo="/today-focus" />
      {isLoading ? (
        <div className="mx-5 p-5 rounded-3xl bg-card border border-border/30 h-20 animate-pulse" />
      ) : focus.length === 0 ? (
        <div className="mx-5 p-5 rounded-3xl border border-dashed border-border/50 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-muted/50 flex items-center justify-center shrink-0">
            <Target className="w-5 h-5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Nothing on your plate</p>
            <p className="text-xs text-muted-foreground">Action items you capture will show up here.</p>
          </div>
        </div>
      ) : (
        <div className="mx-5 space-y-2">
          {focus.map((d) => (
            <Link
              key={d.id}
              to={`/thought/${d.id}`}
              className="p-4 rounded-3xl bg-card border border-border/30 shadow-sm flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-[#747343]/20 flex items-center justify-center shrink-0">
                <CheckCircle className="w-5 h-5 text-[#747343]" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-sm text-foreground truncate">{d.title || "Untitled"}</h4>
                {d.ai_summary && <p className="text-xs text-muted-foreground mt-0.5 truncate">{d.ai_summary}</p>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}