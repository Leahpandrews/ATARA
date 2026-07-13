import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Sparkles, ChevronRight } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function WeeklyReviewCard() {
  const [show, setShow] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const dumps = await base44.entities.BrainDump.list("-created_date", 20);
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const hasRecent = (dumps || []).some(
          (d) => d.created_date && new Date(d.created_date) >= weekAgo
        );
        setShow(hasRecent);
      } catch (e) {
        setShow(false);
      }
    })();
  }, []);

  if (!show) return null;

  return (
    <Link to="/weekly-review" className="block mx-5">
      <div className="p-4 rounded-3xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-primary/15 flex items-center justify-center shrink-0">
          <Sparkles className="w-6 h-6 text-primary" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-bold text-foreground">Your Week in Review</p>
          <p className="text-xs text-muted-foreground">AI-powered patterns & insights from your captures</p>
        </div>
        <ChevronRight className="w-5 h-5 text-muted-foreground/60 shrink-0" />
      </div>
    </Link>
  );
}