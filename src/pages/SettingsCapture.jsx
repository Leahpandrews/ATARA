import { useState, useEffect } from "react";
import { Loader2, Check, Mic, CheckCircle2, AlertCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import SettingsSubHeader from "@/components/settings/SettingsSubHeader";
import SettingToggleRow from "@/components/settings/SettingToggleRow";
import SettingCard from "@/components/settings/SettingCard";
import SheetSelect from "@/components/SheetSelect";

const modeOptions = [
  { value: "type", label: "Type" },
  { value: "voice", label: "Voice" },
  { value: "photo", label: "Photo" },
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
  enter_to_submit: false,
  auto_organize: false,
  skip_review: false,
  default_category: "",
  voice_language: "en-US",
  photo_quality: "compressed",
  auto_archive_days: 0,
  draft_autosave: true,
  dictation_enabled: false,
};

export default function SettingsCapture() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState(defaults);
  const [micStatus, setMicStatus] = useState("idle"); // idle | granted | blocked
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setSettings({
          default_mode: me.capture_default_mode || "type",
          auto_organize: me.capture_auto_organize ?? false,
          skip_review: me.capture_skip_review ?? false,
          enter_to_submit: me.capture_enter_to_submit ?? false,
          default_category: me.capture_default_category || "",
          voice_language: me.capture_voice_language || "en-US",
          photo_quality: me.capture_photo_quality || "compressed",
          auto_archive_days: me.capture_auto_archive_days ?? 0,
          draft_autosave: me.capture_draft_autosave ?? true,
          dictation_enabled: me.dictation_enabled ?? false,
        });
      } catch (e) {}
      try {
        if (navigator.permissions?.query) {
          const p = await navigator.permissions.query({ name: "microphone" });
          setMicStatus(
            p.state === "granted" ? "granted" : p.state === "denied" ? "blocked" : "idle"
          );
        }
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const update = (key, value) => setSettings((s) => ({ ...s, [key]: value }));

  const requestMic = async () => {
    setChecking(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setMicStatus("granted");
    } catch (e) {
      setMicStatus("blocked");
    }
    setChecking(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await base44.auth.updateMe({
        capture_default_mode: settings.default_mode,
        capture_auto_organize: settings.auto_organize,
        capture_skip_review: settings.skip_review,
        capture_enter_to_submit: settings.enter_to_submit,
        capture_default_category: settings.default_category,
        capture_voice_language: settings.voice_language,
        capture_photo_quality: settings.photo_quality,
        capture_auto_archive_days: settings.auto_archive_days,
        capture_draft_autosave: settings.draft_autosave,
        dictation_enabled: settings.dictation_enabled,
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

          <SettingToggleRow
            title="Enter to Capture"
            description="Press Enter to capture your thought instead of tapping the button. Use Shift+Enter for a new line."
            checked={settings.enter_to_submit}
            onChange={(v) => update("enter_to_submit", v)}
          />
        </SettingCard>

        {/* Microphone */}
        <SettingCard
          title="Microphone"
          description="Grant access once so dictation works in a single tap."
        >
          <div className="flex flex-col items-center text-center py-2">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-3 ${
                micStatus === "granted"
                  ? "bg-primary/15 text-primary"
                  : micStatus === "blocked"
                  ? "bg-destructive/15 text-destructive"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {micStatus === "granted" ? (
                <CheckCircle2 className="w-7 h-7" />
              ) : micStatus === "blocked" ? (
                <AlertCircle className="w-7 h-7" />
              ) : (
                <Mic className="w-7 h-7" />
              )}
            </div>
            <p className="text-sm font-semibold text-foreground">
              {micStatus === "granted"
                ? "Microphone allowed"
                : micStatus === "blocked"
                ? "Microphone blocked"
                : "Microphone not set up"}
            </p>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed max-w-xs">
              {micStatus === "granted"
                ? "You're ready to dictate."
                : micStatus === "blocked"
                ? "Allow microphone in your browser or site settings, then retry."
                : "Tap below to allow access once. We'll remember it."}
            </p>
            {micStatus !== "granted" && (
              <button
                type="button"
                onClick={requestMic}
                disabled={checking}
                className="mt-4 px-5 h-11 rounded-full bg-primary text-primary-foreground text-sm font-medium flex items-center gap-2 disabled:opacity-60"
              >
                {checking ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
                {checking
                  ? "Checking..."
                  : micStatus === "blocked"
                  ? "Try again"
                  : "Enable microphone"}
              </button>
            )}
          </div>
        </SettingCard>

        {/* Dictation */}
        <SettingCard title="Dictation" description="Choose how voice capture behaves.">
          <SettingToggleRow
            title="Enable Dictation"
            description="Show the mic button on capture and search."
            checked={settings.dictation_enabled}
            onChange={(v) => update("dictation_enabled", v)}
          />
          <div className="space-y-2 pt-1">
            <p className="text-sm font-semibold text-foreground">Voice Language</p>
            <p className="text-xs text-muted-foreground">
              Language used for speech-to-text dictation.
            </p>
            <SheetSelect
              value={settings.voice_language}
              onChange={(v) => update("voice_language", v)}
              options={languageOptions}
              triggerClassName="w-full rounded-xl bg-muted/30 border border-border/40 px-3 text-sm text-foreground"
            />
          </div>
        </SettingCard>

        {/* Input Preferences */}
        <SettingCard title="Input Preferences" description="Photo capture defaults.">
          <div className="space-y-2">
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
        <SettingCard title="Retention" description="Clear past thoughts automatically.">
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

        <div className="p-4 rounded-2xl bg-muted/30 border border-border/20">
          <p className="text-xs text-muted-foreground leading-relaxed">
            <span className="font-semibold text-foreground">On iPhone/iOS:</span> in-app
            dictation relies on the browser speech engine, which isn't available in Safari. For
            now, use your iPhone keyboard's mic key to dictate into any text field. A
            cross-platform voice option is coming soon.
          </p>
        </div>

        {/* Save */}
        <Button onClick={handleSave} disabled={saving} className="w-full h-12 rounded-2xl">
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : saved ? <Check className="w-4 h-4 mr-2" /> : null}
          {saving ? "Saving..." : saved ? "Saved!" : "Save Capture Settings"}
        </Button>
      </div>
    </div>
  );
}