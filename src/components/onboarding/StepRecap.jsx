import { User, Bot, Folder, FileText, Cloud, Calendar, PartyPopper } from "lucide-react";
import OnboardingActions from "./OnboardingActions";

export default function StepRecap({
  userName,
  aiName,
  folders,
  bio,
  drives,
  calendars,
  onFinish,
  saving,
}) {
  const driveLabels = {
    google_drive: "Google Drive",
    onedrive: "OneDrive",
    dropbox: "Dropbox",
  };
  const calLabels = {
    google_calendar: "Google Calendar",
    outlook: "Outlook Calendar",
  };

  const rows = [
    { icon: User, label: "Your name", value: userName || "Not set" },
    { icon: Bot, label: "Your assistant", value: aiName || "Not named yet" },
    {
      icon: Folder,
      label: "Categories",
      value: folders.length
        ? folders.map((f) => f.name).join(", ")
        : "None",
    },
    {
      icon: FileText,
      label: "About you",
      value: bio
        ? bio.length > 90
          ? bio.slice(0, 90) + "…"
          : bio
        : "Not provided",
    },
    {
      icon: Cloud,
      label: "Drives",
      value: drives.length
        ? drives.map((d) => driveLabels[d] || d).join(", ")
        : "None connected",
    },
    {
      icon: Calendar,
      label: "Calendars",
      value: calendars.length
        ? calendars.map((c) => calLabels[c] || c).join(", ")
        : "None connected",
    },
  ];

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 mb-5 text-primary">
        <PartyPopper className="w-5 h-5" />
        <span className="text-sm font-medium">Setup complete</span>
      </div>
      <div className="space-y-2.5">
        {rows.map((r, i) => {
          const Icon = r.icon;
          return (
            <div
              key={i}
              className="flex items-start gap-3 p-3.5 rounded-2xl bg-card border border-border/40"
            >
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{r.label}</p>
                <p className="text-sm font-medium text-foreground break-words">
                  {r.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground mt-4 leading-relaxed">
        You can adjust any of this later from your profile.
      </p>
      <div className="flex-1" />
      <OnboardingActions
        onContinue={onFinish}
        hideSkip
        canContinue={true}
        loading={saving}
        continueLabel="Finish & get started"
      />
    </div>
  );
}