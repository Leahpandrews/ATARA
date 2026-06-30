import { Link } from "react-router-dom";
import { Brain, ArrowRight } from "lucide-react";

export default function BrainDumpCTA() {
  return (
    <Link to="/capture" className="block mx-5">
      <div className="flex items-center gap-4 p-5 rounded-3xl bg-gradient-to-r from-primary/15 to-primary/5 border border-primary/15">
        <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center shrink-0">
          <Brain className="w-6 h-6 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-foreground text-base">Ready to unload your thoughts?</h3>
          <p className="text-xs text-muted-foreground">Dump whatever's in your head</p>
        </div>
        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shrink-0 shadow-md shadow-primary/20">
          <ArrowRight className="w-5 h-5 text-primary-foreground" />
        </div>
      </div>
    </Link>
  );
}