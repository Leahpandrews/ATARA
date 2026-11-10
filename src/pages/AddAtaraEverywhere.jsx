import { useMemo } from "react";
import { Link } from "react-router-dom";
import BackButton from "@/components/BackButton";
import {
  Mic,
  Hand,
  Lock,
  LayoutDashboard,
  Square,
  Search,
  Share2,
  Watch,
  Bot,
  LayoutGrid,
  Smartphone,
  Zap,
  CheckCircle2,
  Globe,
  Chrome,
  ChevronRight,
} from "lucide-react";

const IOS_INTEGRATIONS = [
  { key: "siri", icon: Mic, name: "Siri & App Intents", steps: ["Open the Shortcuts app", "Create a shortcut that calls Atara's capture endpoint", "Add a Siri phrase like \"Hey Siri, capture to Atara\""] },
  { key: "action", icon: Hand, name: "Action Button", steps: ["Settings → Action Button", "Select Atara as the action", "Assign a capture intent"] },
  { key: "lock", icon: Lock, name: "Lock Screen Control", steps: ["Add Atara's control to Lock Screen", "Tap to open Quick Capture"] },
  { key: "control_center", icon: LayoutDashboard, name: "Control Center", steps: ["Settings → Control Center", "Add Atara's control"] },
  { key: "widget", icon: LayoutGrid, name: "Home Screen Widget", steps: ["Long-press home screen", "Add the Atara widget", "Tap to capture"] },
  { key: "spotlight", icon: Search, name: "Spotlight", steps: ["Search 'capture' in Spotlight", "Open Atara Quick Capture"] },
  { key: "share", icon: Share2, name: "Share Sheet", steps: ["Tap Share in any app", "Choose Atara", "Send text into Quick Capture"] },
  { key: "watch", icon: Watch, name: "Apple Watch", steps: ["Install Atara on Apple Watch", "Use the Quick Capture complication"] },
];

const ANDROID_INTEGRATIONS = [
  { key: "assistant", icon: Bot, name: "Google Assistant / App Actions", steps: ["Say \"Hey Google, capture to Atara\"", "Uses Atara's App Action intent"] },
  { key: "quick_settings", icon: Square, name: "Quick Settings Tile", steps: ["Edit Quick Settings", "Add the Atara tile", "Tap to capture"] },
  { key: "widget", icon: LayoutGrid, name: "Home Screen Widget", steps: ["Long-press home screen", "Add the Atara widget"] },
  { key: "shortcut", icon: Zap, name: "App Shortcuts", steps: ["Long-press Atara icon", "Tap a quick action shortcut"] },
  { key: "share", icon: Share2, name: "Share Target", steps: ["Tap Share in any app", "Choose Atara"] },
];

function detectPlatform() {
  const ua = (navigator && navigator.userAgent) || "";
  if (/iPad|iPhone|iPod/.test(ua) && !/Edge/.test(ua)) return "ios";
  if (/Android/.test(ua)) return "android";
  return "web";
}

function Section({ title, integrations }) {
  return (
    <div>
      <h3 className="text-base font-bold text-foreground mb-2 px-1 flex items-center gap-2">
        <Smartphone className="w-4 h-4" /> {title}
      </h3>
      <div className="space-y-3">
        {integrations.map((it) => (
          <div key={it.key} className="p-4 rounded-2xl bg-card border border-border/30 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-xl bg-muted/50 flex items-center justify-center shrink-0">
                <it.icon className="w-5 h-5 text-foreground" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-foreground">{it.name}</p>
              </div>
              <span className="text-sm font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600">
                Native
              </span>
            </div>
            <ol className="space-y-1">
              {it.steps.map((st, i) => (
                <li key={i} className="text-sm text-muted-foreground flex gap-2">
                  <span className="text-foreground/50">{i + 1}.</span> {st}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AddAtaraEverywhere() {
  const platform = useMemo(detectPlatform, []);
  const deepLink = "https://atara.base44.app/capture?text=...";

  return (
    <div className="min-h-screen pb-6">
      <div className="flex items-center justify-between px-5 h-14 mb-2">
        <BackButton />
        <h2 className="font-semibold text-foreground">Add Atara Everywhere</h2>
        <div className="w-6" />
      </div>
      <div className="px-5 space-y-5">
        <p className="text-sm text-muted-foreground px-1">
          Set up quick capture from anywhere on your device. Detected platform:{" "}
          <span className="font-semibold text-foreground capitalize">
            {platform === "web" ? "Web (this browser)" : platform}
          </span>
          .
        </p>

        <div className="p-4 rounded-2xl bg-card border border-border/30 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <Chrome className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Chrome Extension</p>
              <p className="text-sm text-muted-foreground">Save a page, its highlight and a note to your inbox.</p>
            </div>
          </div>
          <Link
            to="/connect-extension"
            className="w-full h-12 rounded-full bg-primary text-primary-foreground font-semibold flex items-center justify-center"
          >
            Connect Chrome extension
          </Link>
          <p className="text-sm text-muted-foreground mt-2">
            Install the extension first, then press Connect inside it — it links to your account
            automatically, with nothing to copy or paste.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border/30 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <Globe className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Web Deep Link</p>
              <p className="text-sm text-muted-foreground">Open Quick Capture with text pre-filled.</p>
            </div>
          </div>
          <code className="block text-sm bg-muted/40 rounded-lg px-3 py-2 text-foreground break-all">{deepLink}</code>
          <p className="text-sm text-muted-foreground mt-2">
            Add <code className="text-foreground">auto=1</code> to process automatically.
          </p>
        </div>

        {platform === "ios" ? (
          <Section title="iPhone" integrations={IOS_INTEGRATIONS} />
        ) : platform === "android" ? (
          <Section title="Android" integrations={ANDROID_INTEGRATIONS} />
        ) : (
          <>
            <Section title="iPhone" integrations={IOS_INTEGRATIONS} />
            <Section title="Android" integrations={ANDROID_INTEGRATIONS} />
          </>
        )}

        <div className="p-4 rounded-2xl bg-muted/30 border border-border/30">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-brand-green shrink-0 mt-0.5" />
            <p className="text-sm text-muted-foreground">
              All entry points feed into{" "}
              <span className="text-foreground font-medium">one shared capture pipeline</span>. Native
              integrations require the Atara mobile app (iOS/Android), built outside the web environment.
            </p>
          </div>
        </div>

        <Link
          to="/settings/quick-capture"
          className="w-full flex items-center gap-4 px-4 py-4 rounded-3xl bg-card border border-border/30 shadow-sm hover:bg-muted/40 transition-colors"
        >
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 text-left">
            <p className="text-sm font-medium text-foreground">Quick Capture Settings</p>
            <p className="text-sm text-muted-foreground">Voice, auto-listen, feedback.</p>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground/60 shrink-0" />
        </Link>
      </div>
    </div>
  );
}