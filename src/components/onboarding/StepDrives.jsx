import { HardDrive, Clock } from "lucide-react";
import OnboardingActions from "./OnboardingActions";

export default function StepDrives({ onNext, onSkip }) {
  return (
    <div className="flex flex-col h-full">
      <div className="space-y-3">
        <div className="w-full flex items-center gap-3 p-4 rounded-2xl border border-border/40 bg-card opacity-90">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-muted">
            <HardDrive className="w-5 h-5 text-muted-foreground" />
          </div>
          <span className="flex-1 text-left text-sm font-medium text-foreground">
            Google Drive
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent/15 text-accent text-xs font-semibold">
            <Clock className="w-3 h-3" /> Coming soon
          </span>
        </div>
      </div>
      <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
        We're putting the finishing touches on Google Drive. You'll be able to connect it from
        Settings once it's ready.
      </p>
      <div className="flex-1" />
      <OnboardingActions
        onContinue={onNext}
        onSkip={onSkip}
        continueLabel="Continue"
      />
    </div>
  );
}