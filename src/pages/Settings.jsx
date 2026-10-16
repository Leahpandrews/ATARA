import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import BackButton from "@/components/BackButton";
import {
  ArrowLeft,
  ChevronRight,
  Settings as SettingsIcon,
  Bell,
  Camera,
  Sparkles,
  Palette,
  HardDrive,
  Download,
  Inbox,
  Link2,
  Zap,
  Share2,
  HelpCircle,
  Info,
  Trash2,
  BarChart3,
  LogOut,
  KeyRound,
  Search,
  X,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { colorSchemes } from "@/components/settings/themePresets";
import DeleteAccountDialog from "@/components/settings/DeleteAccountDialog";

export default function Settings() {
  const [themeLabel, setThemeLabel] = useState("Light");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        const mode = me.theme_mode || "system";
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
      { label: "General", icon: SettingsIcon, to: "/settings/general", kw: ["name", "email", "profile", "language", "timezone"] },
      { label: "Notifications", icon: Bell, to: "/settings/notifications", kw: ["alerts", "reminders", "email", "push"] },
      { label: "Capture Settings", icon: Camera, to: "/settings/capture", kw: ["photo", "camera", "file", "upload", "microphone", "dictation", "speech", "voice", "transcribe", "retention", "archive"] },
      { label: "AI Preferences", icon: Sparkles, to: "/settings/ai", kw: ["persona", "personality", "assistant name", "ask atara", "default brain", "tags", "calendar", "processing", "voice mode", "read aloud"] },
      { label: "Themes", icon: Palette, value: themeLabel, to: "/settings/themes", kw: ["dark mode", "light mode", "color", "appearance"] },
      { label: "Plans & Billing", icon: Sparkles, to: "/pricing", kw: ["subscription", "upgrade", "plus", "premium", "payment"] },
      { label: "Usage", icon: BarChart3, to: "/usage", kw: ["limits", "credits", "quota", "stats"] },
      { label: "Quick Capture", icon: Zap, to: "/settings/quick-capture", kw: ["shortcut", "fast", "widget"] },
      { label: "Add Atara Everywhere", icon: Share2, to: "/add-atara-everywhere", kw: ["siri", "share sheet", "widget", "shortcut", "ios", "android"] },
    ],
  },
  {
    title: "Data & Sync",
    items: [
      { label: "Connected Accounts", icon: Link2, to: "/settings/integrations", kw: ["gmail", "google calendar", "google drive", "integrations", "google", "external", "sync"] },
      { label: "Storage", icon: HardDrive, to: "/settings/storage", kw: ["google drive", "cloud", "attachments", "files"] },
      { label: "Export", icon: Download, to: "/settings/export", kw: ["backup", "download", "pdf", "csv"] },
      { label: "Drafts & Review", icon: Inbox, to: "/drafts", kw: ["pending", "review", "unconfirmed", "processing"] },
      { label: "Delete Account", icon: Trash2, action: "delete-account", danger: true, kw: ["remove", "close", "erase"] },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Change Password", icon: KeyRound, to: "/forgot-password", kw: ["reset", "security", "login"] },
      { label: "Sign Out", icon: LogOut, action: "sign-out", kw: ["logout", "log out", "exit"] },
    ],
  },
  {
    title: "Other",
    items: [
      { label: "Help & Support", icon: HelpCircle, to: "/help", kw: ["faq", "contact", "troubleshoot", "support"] },
      { label: "About ATARA", icon: Info, to: "/about", kw: ["version", "company", "mission"] },
    ],
  },
];

  const query = search.trim().toLowerCase();
  const allItems = sections.flatMap((s) => s.items.map((item) => ({ ...item, section: s.title })));
  const filtered = query
    ? allItems.filter((item) => {
        const haystack = (item.label + " " + (item.kw || []).join(" ")).toLowerCase();
        return haystack.includes(query);
      })
    : null;

  return (
    <div className="min-h-screen pb-6">
      <div className="flex items-center justify-between px-5 h-14 mb-2">
        <BackButton />
        <h2 className="font-semibold text-foreground">Settings</h2>
        <div className="w-6" />
      </div>

      <div className="px-5 space-y-6">
        {/* Settings search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search settings..."
            className="w-full h-12 pl-11 pr-10 rounded-2xl bg-card border border-border/30 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-full hover:bg-muted/60"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          )}
        </div>

        {/* Search results (flat list) or normal sections */}
        {filtered ? (
          filtered.length === 0 ? (
            <div className="text-center py-12 text-sm text-muted-foreground">
              No settings found for "{search}"
            </div>
          ) : (
            <div>
              <h3 className="text-base font-bold text-foreground mb-2 px-1">
                {filtered.length} result{filtered.length !== 1 ? "s" : ""}
              </h3>
              <div className="rounded-3xl bg-card border border-border/30 shadow-sm overflow-hidden divide-y divide-border/30">
                {filtered.map((item) =>
                  item.action ? (
                    <button
                      key={item.label}
                      onClick={async () => {
                        if (item.action === "delete-account") setDeleteOpen(true);
                        if (item.action === "sign-out") await base44.auth.logout("/login");
                      }}
                      className="w-full flex items-center gap-4 px-4 py-4 hover:bg-muted/40 transition-colors text-left"
                    >
                      <div className="w-9 h-9 rounded-xl bg-destructive/10 flex items-center justify-center shrink-0">
                        <item.icon className="w-5 h-5 text-destructive" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="block text-sm font-medium text-destructive">{item.label}</span>
                        <span className="block text-xs text-muted-foreground">{item.section}</span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground/60 shrink-0" />
                    </button>
                  ) : (
                    <Link
                      key={item.label}
                      to={item.to}
                      className="w-full flex items-center gap-4 px-4 py-4 hover:bg-muted/40 transition-colors text-left"
                    >
                      <div className="w-9 h-9 rounded-xl bg-muted/50 flex items-center justify-center shrink-0">
                        <item.icon className="w-5 h-5 text-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="block text-sm font-medium text-foreground">{item.label}</span>
                        <span className="block text-xs text-muted-foreground">{item.section}</span>
                      </div>
                      {item.value && (
                        <span className="text-sm text-muted-foreground">{item.value}</span>
                      )}
                      <ChevronRight className="w-5 h-5 text-muted-foreground/60 shrink-0" />
                    </Link>
                  )
                )}
              </div>
            </div>
          )
        ) : (
        <>
        {sections.map((section) => (
          <div key={section.title}>
            <h3 className="text-base font-bold text-foreground mb-2 px-1">{section.title}</h3>
            <div className="rounded-3xl bg-card border border-border/30 shadow-sm overflow-hidden divide-y divide-border/30">
              {section.items.map((item) =>
                item.action ? (
                  <button
                    key={item.label}
                    onClick={async () => {
                      if (item.action === "delete-account") setDeleteOpen(true);
                      if (item.action === "sign-out") await base44.auth.logout("/login");
                    }}
                    className="w-full flex items-center gap-4 px-4 py-4 hover:bg-muted/40 transition-colors text-left"
                  >
                    <div className="w-9 h-9 rounded-xl bg-destructive/10 flex items-center justify-center shrink-0">
                      <item.icon className="w-5 h-5 text-destructive" />
                    </div>
                    <span className="flex-1 text-sm font-medium text-destructive">{item.label}</span>
                    <ChevronRight className="w-5 h-5 text-muted-foreground/60 shrink-0" />
                  </button>
                ) : (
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
                )
              )}
            </div>
          </div>
        ))}
        </>
        )}
      </div>
      <DeleteAccountDialog open={deleteOpen} onOpenChange={setDeleteOpen} />
    </div>
  );
}