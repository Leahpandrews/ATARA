import { Cloud, HardDrive, Database } from "lucide-react";
import OnboardingActions from "./OnboardingActions";

const PROVIDERS = [
  { id: "google_drive", label: "Google Drive", icon: HardDrive },
  { id: "onedrive", label: "OneDrive", icon: Cloud },
  { id: "dropbox", label: "Dropbox", icon: Database },
];

export default function StepDrives({ selected, setSelected, onNext, onSkip }) {
  const toggle = (id) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  return (
    <div className="flex flex-col h-full">
      <div className="space-y-3">
        {PROVIDERS.map((p) => {
          const on = selected.includes(p.id);
          const Icon = p.icon;
          return (
            <button
              key={p.id}
              onClick={() => toggle(p.id)}
              type="button"
              className={`w-full flex items-center gap-3 p-4 rounded-2xl border transition-colors ${
                on ? "border-primary bg-primary/10" : "border-border/40 bg-card"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  on ? "bg-primary text-primary-foreground" : "bg-muted"
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span className="flex-1 text-left text-sm font-medium text-foreground">
                {p.label}
              </span>
              <div
                className={`w-5 h-5 rounded-full border-2 ${
                  on ? "border-primary bg-primary" : "border-muted-foreground/30"
                }`}
              />
            </button>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
        We'll securely connect the drives you pick the moment your setup is complete.
      </p>
      <div className="flex-1" />
      <OnboardingActions
        onContinue={onNext}
        onSkip={onSkip}
        continueLabel={selected.length ? "Continue" : "Skip for now"}
      />
    </div>
  );
}