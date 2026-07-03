import { useState, useEffect } from "react";
import { Loader2, Check, Sun, Moon, Monitor, Palette, Type } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import SettingsSubHeader from "@/components/settings/SettingsSubHeader";
import SettingCard from "@/components/settings/SettingCard";
import { colorSchemes, fontOptions } from "@/components/settings/themePresets";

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
  const [fontId, setFontId] = useState("system");

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setMode(me.theme_mode || "light");
        setColorId(me.theme_color || "sage");
        setFontId(me.theme_font || "system");
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  // Live preview
  useEffect(() => {
    const root = document.documentElement;
    const scheme = colorSchemes.find((c) => c.id === colorId) || colorSchemes[0];
    const font = fontOptions.find((f) => f.id === fontId) || fontOptions[0];

    let isDark;
    if (mode === "dark") isDark = true;
    else if (mode === "light") isDark = false;
    else isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

    root.classList.toggle("dark", isDark);
    const vars = isDark ? scheme.dark : scheme.light;
    root.style.setProperty("--primary", vars.primary);
    root.style.setProperty("--accent", vars.accent);
    root.style.setProperty("--ring", vars.ring);
    root.style.setProperty("--font-heading", font.heading);
    root.style.setProperty("--font-body", font.body);
  }, [mode, colorId, fontId]);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await base44.auth.updateMe({
        theme_mode: mode,
        theme_color: colorId,
        theme_font: fontId,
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
            {colorSchemes.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setColorId(c.id)}
                className={`flex items-center gap-3 p-3 rounded-2xl border transition-all text-left ${
                  colorId === c.id
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border/40 bg-card hover:bg-muted/30"
                }`}
              >
                <div
                  className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center"
                  style={{ backgroundColor: c.swatch }}
                >
                  {colorId === c.id && <Check className="w-5 h-5 text-white" />}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{c.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{c.description}</p>
                </div>
              </button>
            ))}
          </div>
        </SettingCard>

        {/* Font Style */}
        <SettingCard title="Font Style" description="Change the vibe of your text.">
          <div className="space-y-2">
            {fontOptions.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFontId(f.id)}
                className={`w-full flex items-center justify-between p-3 rounded-2xl border transition-all text-left ${
                  fontId === f.id
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border/40 bg-card hover:bg-muted/30"
                }`}
              >
                <div>
                  <p className="text-sm font-semibold text-foreground" style={{ fontFamily: f.heading }}>
                    {f.name}
                  </p>
                  <p className="text-xs text-muted-foreground" style={{ fontFamily: f.body }}>
                    {f.sample}
                  </p>
                </div>
                {fontId === f.id && <Check className="w-4 h-4 text-primary shrink-0" />}
              </button>
            ))}
          </div>
        </SettingCard>

        {/* Preview */}
        <SettingCard title="Preview" description="See how your choices look.">
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-muted/30">
              <p className="text-xs text-muted-foreground mb-1">Sample Card</p>
              <p className="text-base font-bold text-foreground">Your organized thoughts</p>
              <p className="text-sm text-muted-foreground mt-1">Here's what your brain looks like today.</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm">Primary Button</Button>
              <Button size="sm" variant="outline">Outline</Button>
              <Button size="sm" variant="ghost">Ghost</Button>
            </div>
          </div>
        </SettingCard>

        {/* Save */}
        <Button onClick={handleSave} disabled={saving} className="w-full h-12 rounded-2xl">
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : saved ? <Check className="w-4 h-4 mr-2" /> : null}
          {saving ? "Saving..." : saved ? "Saved!" : "Save Theme"}
        </Button>
      </div>
    </div>
  );
}