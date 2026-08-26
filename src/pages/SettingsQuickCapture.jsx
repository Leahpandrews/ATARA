import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Loader2, Check, ChevronRight, Zap } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import SettingsSubHeader from "@/components/settings/SettingsSubHeader";
import SettingCard from "@/components/settings/SettingCard";
import SettingToggleRow from "@/components/settings/SettingToggleRow";

const defaults = {
  quick_voice_enabled: true,
  auto_listen: false,
  auto_organize: false,
  haptic: true,
  sound: false,
  quick_default: "voice",
};

export default function SettingsQuickCapture() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [s, setS] = useState(defaults);

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setS({
          quick_voice_enabled: me.capture_quick_voice_enabled ?? true,
          auto_listen: me.capture_auto_listen ?? false,
          auto_organize: me.capture_auto_organize ?? false,
          haptic: me.capture_haptic ?? true,
          sound: me.capture_sound ?? false,
          quick_default: me.capture_quick_default || "voice",
        });
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const update = (k, v) => setS((p) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await base44.auth.updateMe({
        capture_quick_voice_enabled: s.quick_voice_enabled,
        capture_auto_listen: s.auto_listen,
        capture_auto_organize: s.auto_organize,
        capture_haptic: s.haptic,
        capture_sound: s.sound,
        capture_quick_default: s.quick_default,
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
      <SettingsSubHeader title="Quick Capture" />
      <div className="px-5 space-y-6">
        <SettingCard title="Voice Capture" description="Low-friction dictation from any entry point.">
          <SettingToggleRow
            title="Enable Voice Capture"
            description="Allow dictation in Quick Capture."
            checked={s.quick_voice_enabled}
            onChange={(v) => update("quick_voice_enabled", v)}
          />
          <SettingToggleRow
            title="Auto-Listen on Open"
            description="Begin listening the moment Quick Capture opens (best on mobile)."
            checked={s.auto_listen}
            onChange={(v) => update("auto_listen", v)}
          />
          <div className="space-y-2 pt-1">
            <p className="text-sm font-semibold text-foreground">Preferred Default</p>
            <p className="text-xs text-muted-foreground">What Quick Capture opens to first.</p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              {[
                { value: "voice", label: "Voice" },
                { value: "text", label: "Text" },
              ].map((o) => (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => update("quick_default", o.value)}
                  className={`py-2.5 rounded-xl text-sm font-medium transition-all ${
                    s.quick_default === o.value
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/50 text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        </SettingCard>

        <SettingCard title="Processing" description="How Atara handles captures automatically.">
          <SettingToggleRow
            title="Auto-Organize High-Confidence"
            description="Let Atara organize and route captures automatically when it's confident."
            checked={s.auto_organize}
            onChange={(v) => update("auto_organize", v)}
          />
        </SettingCard>

        <SettingCard title="Feedback" description="Confirmation cues after a capture.">
          <SettingToggleRow
            title="Haptic Feedback"
            description="Vibrate briefly when a capture is saved (mobile)."
            checked={s.haptic}
            onChange={(v) => update("haptic", v)}
          />
          <SettingToggleRow
            title="Confirmation Sound"
            description="Play a soft sound when a capture is saved."
            checked={s.sound}
            onChange={(v) => update("sound", v)}
          />
        </SettingCard>

        <Link
          to="/add-atara-everywhere"
          className="w-full flex items-center gap-4 px-4 py-4 rounded-3xl bg-card border border-border/30 shadow-sm hover:bg-muted/40 transition-colors"
        >
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 text-left">
            <p className="text-sm font-medium text-foreground">Add Atara Everywhere</p>
            <p className="text-xs text-muted-foreground">Set up Siri, Action Button, widgets & more.</p>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground/60 shrink-0" />
        </Link>

        <Button onClick={handleSave} disabled={saving} className="w-full h-12 rounded-2xl">
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : saved ? <Check className="w-4 h-4 mr-2" /> : null}
          {saving ? "Saving..." : saved ? "Saved!" : "Save Quick Capture Settings"}
        </Button>
      </div>
    </div>
  );
}