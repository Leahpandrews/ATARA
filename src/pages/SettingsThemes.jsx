import { useState, useEffect } from "react";
import { Loader2, Check, Sun, Moon, Monitor, Palette, Lock } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import SettingsSubHeader from "@/components/settings/SettingsSubHeader";
import SettingCard from "@/components/settings/SettingCard";
import { colorSchemes } from "@/components/settings/themePresets";
import { useEntitlements } from "@/hooks/useEntitlements";
import UpgradeSheet from "@/components/UpgradeSheet";

const modeOptions = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export default function SettingsThemes() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [mode, setMode] = useState("light");
  const [colorId, setColorId] = useState("sage");
  const [fontSize, setFontSize] = useState("normal");
  const { canUse } = useEntitlements();
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const canPremiumThemes = canUse("premium_themes");

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setMode(me.theme_mode || "light");
        setColorId(me.theme_color || "sage");
        setFontSize(me.theme_font_size || "normal");
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  // Live preview
  useEffect(() => {
    const root = document.documentElement;
    const scheme = colorSchemes.find((c) => c.id === colorId) || colorSchemes[0];

    let isDark;
    if (mode === "dark") isDark = true;
    else if (mode === "light") isDark = false;
    else isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

    root.classList.toggle("dark", isDark);
    const vars = isDark ? scheme.dark : scheme.light;
    root.style.setProperty("--primary", vars.primary);
    root.style.setProperty("--accent", vars.accent);
    root.style.setProperty("--ring", vars.ring);
    const sizes = { small: "15px", normal: "16px", large: "18px" };
    root.style.fontSize = sizes[fontSize] || "16px";
  }, [mode, colorId, fontSize]);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await base44.auth.updateMe({
        theme_mode: mode,
        theme_color: colorId,
        theme_font_size: fontSize,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {}
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <Loader2 className="w-6 h-6 text-muted-foreground animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-6">
      <SettingsSubHeader title="Themes" />
      <div className="px-5 space-y-6">
        {/* Appearance Mode */}
        <SettingCard title="Appearance" description="Choose light, dark, or follow your device.">
          <div className="grid grid-cols-3 gap-2">
            {modeOptions.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => setMode(m.value)}
                className={`flex flex-col items-center gap-2 py-4 rounded-2xl transition-all ${
                  mode === m.value
                    ? "bg-primary/10 ring-1 ring-primary"
                    : "bg-muted/30 hover:bg-muted/50"
                }`}
              >
                <m.icon className={`w-5 h-5 ${mode === m.value ? "text-primary" : "text-muted-foreground"}`} />
                <span className={`text-xs font-semibold ${mode === m.value ? "text-primary" : "text-muted-foreground"}`}>
                  {m.label}
                </span>
              </button>
            ))}
          </div>
        </SettingCard>

        {/* Color Scheme */}
        <SettingCard title="Color Scheme" description="Pick the accent color that feels right.">
          <div className="grid grid-cols-2 gap-3">
            {colorSchemes.map((c) => {
              const locked = c.premium && !canPremiumThemes;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    if (locked) {
                      setUpgradeOpen(true);
                      return;
                    }
                    setColorId(c.id);
                  }}
                  className={`flex items-center gap-3 p-3 rounded-2xl border transition-all text-left ${
                    colorId === c.id && !locked
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "border-border/40 bg-card hover:bg-muted/30"
                  } ${locked ? "opacity-60" : ""}`}
                >
                  <div
                    className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center relative"
                    style={{ backgroundColor: c.swatch }}
                  >
                    {colorId === c.id && !locked && <Check className="w-5 h-5 text-white" />}
                    {locked && <Lock className="w-4 h-4 text-white absolute" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate flex items-center gap-1">
                      {c.name}
                      {locked && <span className="text-xs text-primary font-medium">Plus</span>}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{c.description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </SettingCard>

        {/* Font Size */}
        <SettingCard title="Font Size" description="Adjust text size for readability.">
          <div className="grid grid-cols-3 gap-2">
            {[
              { value: "small", label: "Small" },
              { value: "normal", label: "Normal" },
              { value: "large", label: "Large" },
            ].map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => setFontSize(s.value)}
                className={`py-3 rounded-2xl text-sm font-medium transition-all ${
                  fontSize === s.value
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/50 text-muted-foreground hover:bg-muted"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </SettingCard>

        {/* Save */}
        <Button onClick={handleSave} disabled={saving} className="w-full h-12 rounded-2xl">
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : saved ? <Check className="w-4 h-4 mr-2" /> : null}
          {saving ? "Saving..." : saved ? "Saved!" : "Save Theme"}
        </Button>
      </div>
      <UpgradeSheet open={upgradeOpen} onClose={() => setUpgradeOpen(false)} feature="premium_themes" />
    </div>
  );
}