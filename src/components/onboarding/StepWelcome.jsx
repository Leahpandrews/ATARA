import { Input } from "@/components/ui/input";
import { User } from "lucide-react";
import OnboardingActions from "./OnboardingActions";

export default function StepWelcome({ value, onChange, onNext, onSkip }) {
  return (
    <div className="flex flex-col h-full">
      <div className="relative">
        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          autoFocus
          placeholder="Your name or nickname"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && value.trim() && onNext()}
          className="pl-10 h-14 text-base rounded-2xl"
        />
      </div>
      <p className="text-xs text-muted-foreground mt-3">
        This is just for me to greet you. You can change it anytime.
      </p>
      <div className="flex-1" />
      <OnboardingActions
        onContinue={onNext}
        onSkip={onSkip}
        canContinue={value.trim().length > 0}
      />
    </div>
  );
}