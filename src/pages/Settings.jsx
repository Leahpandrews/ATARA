import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import BackButton from "@/components/BackButton";
import {
  ArrowLeft,
  ChevronRight,
  Settings as SettingsIcon,
  Bell,
  Camera,
  Mic,
  Sparkles,
  Palette,
  Cloud,
  HardDrive,
  Upload,
  Download,
  HelpCircle,
  Info,
  Plug,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { colorSchemes } from "@/components/settings/themePresets";
import { MosaicImg } from "@/components/brand/BrandLogos";

export default function Settings() {
  const [themeLabel, setThemeLabel] = useState("Light");

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        const mode = me.theme_mode || "light";
        const color = colorSchemes.find((c) => c.id === (me.theme_color || "sage"));
        const modeLabel = mode.charAt(0).toUpperCase() + mode.slice(1);
        setThemeLabel(color ? `${color.name} · ${modeLabel}` : modeLabel);
      } catch (e) {}
    })();
  }, []);

  const sections = [
  {
    title: "Preferences",
    items: [
      { label: "General", icon: SettingsIcon, to: "/settings/general" },
      { label: "Notifications", icon: Bell, to: "/settings/notifications" },
      { label: "Capture Settings", icon: Camera, to: "/settings/capture" },
      { label: "Voice & Dictation", icon: Mic, to: "/settings/voice" },
      { label: "AI Preferences", icon: Sparkles, to: "/settings/ai" },
      { label: "Themes", icon: Palette, value: themeLabel, to: "/settings/themes" },
      { label: "Breadcrumbs", icon: MosaicImg, to: "/settings/memory-aid" },
    ],
  },
  {
    title: "Integrations",
    items: [
      { label: "Connected Accounts", icon: Plug, to: "/settings/integrations" },
    ],
  },
  {
    title: "Data & Sync",
    items: [
      { label: "Storage", icon: HardDrive, to: "/settings/storage" },
      { label: "Backup & Restore", icon: Cloud, to: "/settings/backup" },
      { label: "Import", icon: Upload, to: "/settings/import" },
      { label: "Export", icon: Download, to: "/settings/export" },
    ],
  },
  {
    title: "Other",
    items: [
      { label: "Help & Support", icon: HelpCircle, to: "/settings/help" },
      { label: "About ATARA", icon: Info, to: "/settings/about" },
    ],
  },
];

  return (
    <div className="min-h-screen pb-6">
      <div className="flex items-center justify-between px-5 h-14 mb-2">
        <BackButton />
        <h2 className="font-semibold text-foreground">Settings</h2>
        <div className="w-6" />
      </div>

      <div className="px-5 space-y-6">
        {sections.map((section) => (
          <div key={section.title}>
            <h3 className="text-base font-bold text-foreground mb-2 px-1">{section.title}</h3>
            <div className="rounded-3xl bg-card border border-border/30 shadow-sm overflow-hidden divide-y divide-border/30">
              {section.items.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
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
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}