import { useState, useEffect } from "react";
import { Loader2, Check, Mic, CheckCircle2, AlertCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import SettingsSubHeader from "@/components/settings/SettingsSubHeader";
import SettingCard from "@/components/settings/SettingCard";
import SettingToggleRow from "@/components/settings/SettingToggleRow";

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

export default function SettingsVoice() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [dictationEnabled, setDictationEnabled] = useState(false);
  const [language, setLanguage] = useState("en-US");
  const [micStatus, setMicStatus] = useState("idle"); // idle | granted | blocked
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setDictationEnabled(me.dictation_enabled ?? false);
        setLanguage(me.capture_voice_language || "en-US");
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
        dictation_enabled: dictationEnabled,
        capture_voice_language: language,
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
      <SettingsSubHeader title="Voice & Dictation" />
      <div className="px-5 space-y-6">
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

        <SettingCard title="Dictation" description="Choose how voice capture behaves.">
          <SettingToggleRow
            title="Enable Dictation"
            description="Show the mic button on capture and search."
            checked={dictationEnabled}
            onChange={setDictationEnabled}
          />
          <div className="space-y-2 pt-1">
            <p className="text-sm font-semibold text-foreground">Voice Language</p>
            <p className="text-xs text-muted-foreground">
              Language used for speech-to-text dictation.
            </p>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full h-10 rounded-xl bg-muted/30 border border-border/40 px-3 text-sm text-foreground outline-none focus:ring-1 focus:ring-primary"
            >
              {languageOptions.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        </SettingCard>

        <div className="p-4 rounded-2xl bg-muted/30 border border-border/20">
          <p className="text-xs text-muted-foreground leading-relaxed">
            <span className="font-semibold text-foreground">On iPhone/iOS:</span> in-app
            dictation relies on the browser speech engine, which isn't available in Safari. For
            now, use your iPhone keyboard's mic key to dictate into any text field. A
            cross-platform voice option is coming soon.
          </p>
        </div>

        <Button onClick={handleSave} disabled={saving} className="w-full h-12 rounded-2xl">
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : saved ? (
            <Check className="w-4 h-4 mr-2" />
          ) : null}
          {saving ? "Saving..." : saved ? "Saved!" : "Save Voice Settings"}
        </Button>
      </div>
    </div>
  );
}