import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ChevronRight,
  Settings as SettingsIcon,
  Bell,
  Camera,
  Sparkles,
  Palette,
  Cloud,
  Upload,
  Download,
  HelpCircle,
  Info,
} from "lucide-react";

const sections = [
  {
    title: "Preferences",
    items: [
      { label: "General", icon: SettingsIcon },
      { label: "Notifications", icon: Bell },
      { label: "Capture Settings", icon: Camera },
      { label: "AI Preferences", icon: Sparkles },
      { label: "Themes", icon: Palette, value: "Light" },
    ],
  },
  {
    title: "Data & Sync",
    items: [
      { label: "Backup & Restore", icon: Cloud },
      { label: "Import", icon: Upload },
      { label: "Export", icon: Download },
    ],
  },
  {
    title: "Other",
    items: [
      { label: "Help & Support", icon: HelpCircle },
      { label: "About Brain Dump", icon: Info },
    ],
  },
];

export default function Settings() {
  return (
    <div className="min-h-screen pb-6">
      <div className="flex items-center justify-between px-5 h-14 mb-2">
        <Link to="/profile">
          <ArrowLeft className="w-6 h-6 text-foreground" />
        </Link>
        <h2 className="font-semibold text-foreground">Settings</h2>
        <div className="w-6" />
      </div>

      <div className="px-5 space-y-6">
        {sections.map((section) => (
          <div key={section.title}>
            <h3 className="text-base font-bold text-foreground mb-2 px-1">{section.title}</h3>
            <div className="rounded-3xl bg-card border border-border/30 shadow-sm overflow-hidden divide-y divide-border/30">
              {section.items.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className="w-full flex items-center gap-4 px-4 py-4 hover:bg-muted/40 transition-colors text-left"
                >
                  <div className="w-9 h-9 rounded-xl bg-muted/50 flex items-center justify-center shrink-0">
                    <item.icon className="w-5 h-5 text-foreground" />
                  </div>
                  <span className="flex-1 text-sm font-medium text-foreground">{item.label}</span>
                  {item.value && (
                    <span className="text-sm text-muted-foreground">{item.value}</span>
                  )}
                  <ChevronRight className="w-5 h-5 text-muted-foreground/60 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}