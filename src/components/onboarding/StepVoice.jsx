import { useState } from "react";
import { Mic, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import OnboardingActions from "./OnboardingActions";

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

export default function StepVoice({
  dictationEnabled,
  setDictationEnabled,
  language,
  setLanguage,
  onNext,
  onSkip,
}) {
  const [status, setStatus] = useState("idle"); // idle | granted | blocked
  const [checking, setChecking] = useState(false);

  const requestMic = async () => {
    setChecking(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setStatus("granted");
      setDictationEnabled(true);
    } catch (e) {
      setStatus("blocked");
    }
    setChecking(false);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="space-y-4">
        <div className="p-5 rounded-2xl border border-border/40 bg-card flex flex-col items-center text-center">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-3 ${
              status === "granted"
                ? "bg-primary/15 text-primary"
                : status === "blocked"
                ? "bg-destructive/15 text-destructive"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {status === "granted" ? (
              <CheckCircle2 className="w-7 h-7" />
            ) : status === "blocked" ? (
              <AlertCircle className="w-7 h-7" />
            ) : (
              <Mic className="w-7 h-7" />
            )}
          </div>
          <p className="text-sm font-semibold text-foreground">
            {status === "granted"
              ? "Microphone ready"
              : status === "blocked"
              ? "Microphone blocked"
              : "Enable your microphone"}
          </p>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed max-w-xs">
            {status === "granted"
              ? "You're all set — we'll only listen when you tap the mic button."
              : status === "blocked"
              ? "You can still type. To use dictation, allow microphone access in your browser settings."
              : "We'll ask once. You can always change this later in Settings."}
          </p>
          {status !== "granted" && (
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
                : status === "blocked"
                ? "Try again"
                : "Enable microphone"}
            </button>
          )}
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Dictation language</p>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full h-11 rounded-xl bg-muted/30 border border-border/40 px-3 text-sm text-foreground outline-none focus:ring-1 focus:ring-primary"
          >
            {languageOptions.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
        On iPhone, use your keyboard's mic key to dictate for now — full in-app voice is on the way.
      </p>
      <div className="flex-1" />
      <OnboardingActions
        onContinue={onNext}
        onSkip={onSkip}
        continueLabel={status === "granted" ? "Continue" : "Skip for now"}
      />
    </div>
  );
}