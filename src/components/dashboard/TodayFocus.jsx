import { Target } from "lucide-react";
import SectionHeader from "./SectionHeader";

export default function TodayFocus() {
  const progress = 60;
  const circumference = 2 * Math.PI * 26;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="space-y-3">
      <SectionHeader title="Today's Focus" actionLabel="Edit" />
      <div className="mx-5 p-5 rounded-3xl bg-card border border-border/30 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center shrink-0">
            <Target className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-bold text-foreground text-sm">Plan Summer Trip</h4>
            <p className="text-xs text-muted-foreground mt-0.5">3 tasks · 5 notes · Due Friday</p>
          </div>
          <div className="relative w-14 h-14 shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="26" stroke="currentColor" strokeWidth="5" fill="none" className="text-muted/40" />
              <circle cx="32" cy="32" r="26" stroke="currentColor" strokeWidth="5" fill="none" className="text-primary transition-all" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-foreground">60%</span>
          </div>
        </div>
      </div>
    </div>
  );
}