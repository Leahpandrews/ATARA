import { useState, useEffect } from "react";
import { Loader2, Check } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import SettingsSubHeader from "@/components/settings/SettingsSubHeader";
import SettingToggleRow from "@/components/settings/SettingToggleRow";
import SettingCard from "@/components/settings/SettingCard";

const modeOptions = [
  { value: "type", label: "Type" },
  { value: "voice", label: "Voice" },
  { value: "photo", label: "Photo" },
];

const brainOptions = [
  { value: "auto", label: "Let AI decide" },
  { value: "THINK", label: "Think Brain" },
  { value: "DO", label: "Do Brain" },
  { value: "REMEMBER", label: "Remember Brain" },
  { value: "CONNECT", label: "Connect Brain" },
];

const languageOptions = [
  { value: "en-US", label: "English (US)" },
  { value: "en-GB", label: "English (UK)" },
  { value: "es-ES", label: "Spanish" },
  { value: "fr-FR", label: "French" },
  { value: "de-DE", label: "German" },
  { value: "it-IT", label: "Italian" },
  { value: "pt-BR", label: "Portuguese (BR)" },
  { value: "ja-JP", label: "Japanese" },
  { value: "zh-CN", label: "Chinese" },
];

const photoQualityOptions = [
  { value: "compressed", label: "Compressed" },
  { value: "full", label: "Full resolution" },
];

const archiveOptions = [
  { value: 0, label: "Off" },
  { value: 7, label: "7 days" },
  { value: 14, label: "14 days" },
  { value: 30, label: "30 days" },
  { value: 90, label: "90 days" },
];

const defaults = {
  default_mode: "type",
  auto_organize: false,
  skip_review: false,
  default_brain: "auto",
  auto_calendar: true,
  tag_count: 3,
  default_category: "",
  voice_language: "en-US",
  photo_quality: "compressed",
  auto_archive_days: 0,
  draft_autosave: true,
};

export default function SettingsCapture() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState(defaults);

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setSettings({
          default_mode: me.capture_default_mode || "type",
          auto_organize: me.capture_auto_organize ?? false,
          skip_review: me.capture_skip_review ?? false,
          default_brain: me.capture_default_brain || "auto",
          auto_calendar: me.capture_auto_calendar ?? true,
          tag_count: me.capture_tag_count ?? 3,
          default_category: me.capture_default_category || "",
          voice_language: me.capture_voice_language || "en-US",
          photo_quality: me.capture_photo_quality || "compressed",
          auto_archive_days: me.capture_auto_archive_days ?? 0,
          draft_autosave: me.capture_draft_autosave ?? true,
        });
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const update = (key, value) => setSettings((s) => ({ ...s, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await base44.auth.updateMe({
        capture_default_mode: settings.default_mode,
        capture_auto_organize: settings.auto_organize,
        capture_skip_review: settings.skip_review,
        capture_default_brain: settings.default_brain,
        capture_auto_calendar: settings.auto_calendar,
        capture_tag_count: settings.tag_count,
        capture_default_category: settings.default_category,
        capture_voice_language: settings.voice_language,
        capture_photo_quality: settings.photo_quality,
        capture_auto_archive_days: settings.auto_archive_days,
        capture_draft_autosave: settings.draft_autosave,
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
      <SettingsSubHeader title="Capture Settings" />
      <div className="px-5 space-y-6">
        {/* Capture Behavior */}
        <SettingCard title="Capture Behavior" description="Control how captures start and flow.">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">Default Mode</p>
            <p className="text-xs text-muted-foreground">What opens first when you tap capture.</p>
            <div className="grid grid-cols-3 gap-2 pt-1">
              {modeOptions.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => update("default_mode", m.value)}
                  className={`py-2.5 rounded-xl text-sm font-medium transition-all ${
                    settings.default_mode === m.value
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/50 text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <SettingToggleRow
            title="Auto-Organize"
            description="Start AI processing automatically when you finish capturing."
            checked={settings.auto_organize}
            onChange={(v) => update("auto_organize", v)}
          />

          <SettingToggleRow
            title="Skip Review Step"
            description="Save captures immediately without a confirmation screen."
            checked={settings.skip_review}
            onChange={(v) => update("skip_review", v)}
          />
        </SettingCard>

        {/* AI Processing */}
        <SettingCard title="AI Processing" description="Control how the AI sorts and tags your thoughts.">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">Default Brain</p>
            <p className="text-xs text-muted-foreground">Force captures to a specific brain, or let AI decide.</p>
            <div className="grid grid-cols-1 gap-1.5 pt-1">
              {brainOptions.map((b) => (
                <button
                  key={b.value}
                  type="button"
                  onClick={() => update("default_brain", b.value)}
                  className={`flex items-center justify-between py-2.5 px-3 rounded-xl text-sm font-medium transition-all ${
                    settings.default_brain === b.value
                      ? "bg-primary/10 text-primary ring-1 ring-primary"
                      : "bg-muted/30 text-muted-foreground hover:bg-muted/50"
                  }`}
                >
                  {b.label}
                  {settings.default_brain === b.value && <Check className="w-4 h-4" />}
                </button>
              ))}
            </div>
          </div>

          <SettingToggleRow
            title="Auto-Create Calendar Events"
            description="Automatically add 'DO' items to your calendar."
            checked={settings.auto_calendar}
            onChange={(v) => update("auto_calendar", v)}
          />

          <div className="space-y-3 pt-1">
            <div>
              <p className="text-sm font-semibold text-foreground">Tag Suggestions</p>
              <p className="text-xs text-muted-foreground">How many tags the AI generates per capture.</p>
            </div>
            <div className="flex items-center gap-4">
              <Slider
                value={[settings.tag_count]}
                onValueChange={(v) => update("tag_count", v[0])}
                min={0}
                max={5}
                step={1}
                className="flex-1"
              />
              <span className="text-lg font-bold text-primary tabular-nums w-8 text-right">{settings.tag_count}</span>
            </div>
          </div>
        </SettingCard>

        {/* Input Preferences */}
        <SettingCard title="Input Preferences" description="Voice and photo capture defaults.">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">Voice Language</p>
            <p className="text-xs text-muted-foreground">Language used for speech-to-text dictation.</p>
            <select
              value={settings.voice_language}
              onChange={(e) => update("voice_language", e.target.value)}
              className="w-full h-10 rounded-xl bg-muted/30 border border-border/40 px-3 text-sm text-foreground outline-none focus:ring-1 focus:ring-primary"
            >
              {languageOptions.map((l) => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2 pt-1">
            <p className="text-sm font-semibold text-foreground">Photo Quality</p>
            <p className="text-xs text-muted-foreground">Compressed saves storage; full preserves detail.</p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              {photoQualityOptions.map((q) => (
                <button
                  key={q.value}
                  type="button"
                  onClick={() => update("photo_quality", q.value)}
                  className={`py-2.5 rounded-xl text-sm font-medium transition-all ${
                    settings.photo_quality === q.value
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/50 text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>
        </SettingCard>

        {/* Retention */}
        <SettingCard title="Retention" description="Keep your brain tidy automatically.">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">Auto-Archive After</p>
            <p className="text-xs text-muted-foreground">Move old, unreviewed captures to archive.</p>
            <div className="grid grid-cols-3 gap-2 pt-1">
              {archiveOptions.map((a) => (
                <button
                  key={a.value}
                  type="button"
                  onClick={() => update("auto_archive_days", a.value)}
                  className={`py-2.5 rounded-xl text-sm font-medium transition-all ${
                    settings.auto_archive_days === a.value
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/50 text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          <SettingToggleRow
            title="Draft Auto-Save"
            description="Recover unsent captures if you close the app."
            checked={settings.draft_autosave}
            onChange={(v) => update("draft_autosave", v)}
          />
        </SettingCard>

        {/* Save */}
        <Button onClick={handleSave} disabled={saving} className="w-full h-12 rounded-2xl">
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : saved ? <Check className="w-4 h-4 mr-2" /> : null}
          {saving ? "Saving..." : saved ? "Saved!" : "Save Capture Settings"}
        </Button>
      </div>
    </div>
  );
}