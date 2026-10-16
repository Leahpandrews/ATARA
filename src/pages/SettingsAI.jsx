import { useState, useEffect } from "react";
import { Loader2, Check, Bot, Volume2, RotateCcw, Gauge, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import SettingsSubHeader from "@/components/settings/SettingsSubHeader";
import SettingCard from "@/components/settings/SettingCard";
import SettingToggleRow from "@/components/settings/SettingToggleRow";
import PersonaSelector from "@/components/settings/PersonaSelector";
import PersonalitySliders from "@/components/settings/PersonalitySliders";
import VoicePreviewButton from "@/components/settings/VoicePreviewButton";
import DictateButton from "@/components/DictateButton";
import { personas, voiceOptions, getPersona, sliderConfigs } from "@/components/settings/aiPersonas";

const defaultSliders = Object.fromEntries(sliderConfigs.map((s) => [s.key, 50]));

const brainOptions = [
  { value: "auto", label: "Let AI decide" },
  { value: "THINK", label: "Think" },
  { value: "DO", label: "Do" },
  { value: "REMEMBER", label: "Remember" },
  { value: "TRACK", label: "Track" },
];

export default function SettingsAI() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [aiName, setAiName] = useState("");
  const [personaId, setPersonaId] = useState("");
  const [voice, setVoice] = useState("river");
  const [speechSpeed, setSpeechSpeed] = useState(1);
  const [voiceMode, setVoiceMode] = useState(false);
  const [sliders, setSliders] = useState(defaultSliders);
  const [customized, setCustomized] = useState(false);
  const [defaultBrain, setDefaultBrain] = useState("auto");
  const [autoCalendar, setAutoCalendar] = useState(true);
  const [tagCount, setTagCount] = useState(3);

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setAiName(me.ai_name || "");
        setPersonaId(me.ai_persona || "");
        setVoice(me.ai_voice || "river");
        setSpeechSpeed(me.ai_speech_speed ?? 1);
        setVoiceMode(me.ai_voice_mode ?? false);
        if (me.ai_personality_sliders) {
          setSliders({ ...defaultSliders, ...me.ai_personality_sliders });
        } else if (me.ai_persona) {
          const p = getPersona(me.ai_persona);
          if (p) setSliders({ ...p.sliders });
        }
        setDefaultBrain(me.capture_default_brain || "auto");
        setAutoCalendar(me.capture_auto_calendar ?? true);
        setTagCount(me.capture_tag_count ?? 3);
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const selectPersona = (p) => {
    setPersonaId(p.id);
    setSliders({ ...p.sliders });
    setCustomized(false);
  };

  const handleSliderChange = (newSliders) => {
    setSliders(newSliders);
    if (personaId) {
      const preset = getPersona(personaId);
      if (preset) {
        const matches = Object.keys(preset.sliders).every(
          (k) => preset.sliders[k] === newSliders[k]
        );
        setCustomized(!matches);
      }
    }
  };

  const resetToPreset = () => {
    const p = getPersona(personaId);
    if (p) {
      setSliders({ ...p.sliders });
      setCustomized(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await base44.auth.updateMe({
        ai_name: aiName,
        ai_persona: personaId,
        ai_voice: voice,
        ai_speech_speed: speechSpeed,
        ai_voice_mode: voiceMode,
        ai_personality_sliders: sliders,
        capture_default_brain: defaultBrain,
        capture_auto_calendar: autoCalendar,
        capture_tag_count: tagCount,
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

  const selectedPersona = getPersona(personaId);

  return (
    <div className="min-h-screen pb-6">
      <SettingsSubHeader title="AI Preferences" />
      <div className="px-5 space-y-8">
        {/* AI Processing */}
        <SettingCard title="AI Processing" description="Control how the AI sorts and tags your thoughts.">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">Default Place</p>
            <p className="text-xs text-muted-foreground">Force captures to a specific place, or let AI decide.</p>
            <div className="grid grid-cols-1 gap-1.5 pt-1">
              {brainOptions.map((b) => (
                <button
                  key={b.value}
                  type="button"
                  onClick={() => setDefaultBrain(b.value)}
                  className={`flex items-center justify-between py-2.5 px-3 rounded-xl text-sm font-medium transition-all ${
                    defaultBrain === b.value
                      ? "bg-primary/10 text-primary ring-1 ring-primary"
                      : "bg-muted/30 text-muted-foreground hover:bg-muted/50"
                  }`}
                >
                  {b.label}
                  {defaultBrain === b.value && <Check className="w-4 h-4" />}
                </button>
              ))}
            </div>
          </div>

          <SettingToggleRow
            title="Auto-Create Calendar Events"
            description="Automatically add 'DO' items to your calendar."
            checked={autoCalendar}
            onChange={setAutoCalendar}
          />

          <div className="space-y-3 pt-1">
            <div>
              <p className="text-sm font-semibold text-foreground">Tag Suggestions</p>
              <p className="text-xs text-muted-foreground">How many tags the AI generates per capture.</p>
            </div>
            <div className="flex items-center gap-4">
              <Slider
                value={[tagCount]}
                onValueChange={(v) => setTagCount(v[0])}
                min={0}
                max={5}
                step={1}
                className="flex-1"
              />
              <span className="text-lg font-bold text-primary tabular-nums w-8 text-right">{tagCount}</span>
            </div>
          </div>
        </SettingCard>

        {/* Name */}
        <div>
          <h3 className="text-base font-bold text-foreground mb-3 px-1">Assistant Name</h3>
          <div className="relative">
            <Bot className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={aiName}
              onChange={(e) => setAiName(e.target.value)}
              placeholder="e.g. Jarvis, Pixie..."
              className="pl-10 pr-11 h-12 rounded-2xl"
            />
            <DictateButton value={aiName} onChange={setAiName} className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9" />
          </div>
        </div>

        {/* Voice */}
        <div>
          <h3 className="text-base font-bold text-foreground mb-1 px-1">Voice</h3>
          <p className="text-sm text-muted-foreground mb-3 px-1">How your AI sounds when speaking aloud.</p>
          <div className="grid grid-cols-1 gap-2">
            {voiceOptions.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setVoice(v.id)}
                className={`flex items-center gap-3 p-3 rounded-2xl border transition-all text-left ${
                  voice === v.id
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border/40 bg-card hover:bg-muted/30"
                }`}
              >
                <Volume2 className={`w-5 h-5 ${voice === v.id ? "text-primary" : "text-muted-foreground"}`} />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-foreground">{v.name}</p>
                  <p className="text-sm text-muted-foreground">{v.description}</p>
                </div>
                <VoicePreviewButton text={v.sample} rate={v.rate} pitch={v.pitch} preferredVoices={v.preferredVoices || []} />
              </button>
            ))}
          </div>
        </div>

        {/* Speed */}
        <div>
          <div className="flex items-center gap-2 mb-1 px-1">
            <Gauge className="w-4 h-4 text-muted-foreground" />
            <h3 className="text-base font-bold text-foreground">Playback Speed</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-4 px-1">Adjust how fast your AI speaks — just like audiobooks and podcasts.</p>
          <div className="p-5 rounded-3xl bg-card border border-border/30 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-muted-foreground">0.5×</span>
              <span className="text-lg font-bold text-primary tabular-nums">{speechSpeed.toFixed(2)}×</span>
              <span className="text-sm font-semibold text-muted-foreground">2.0×</span>
            </div>
            <Slider
              value={[speechSpeed]}
              onValueChange={(v) => setSpeechSpeed(v[0])}
              min={0.5}
              max={2}
              step={0.25}
            />
            <div className="flex justify-between mt-2 px-0.5">
              {[0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((mark) => (
                <button
                  key={mark}
                  type="button"
                  onClick={() => setSpeechSpeed(mark)}
                  className={`text-sm font-medium transition-colors ${
                    speechSpeed === mark ? "text-primary" : "text-muted-foreground/60"
                  }`}
                >
                  {mark}×
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Voice Mode */}
        <div>
          <div className="flex items-center gap-2 mb-1 px-1">
            <Sparkles className="w-4 h-4 text-muted-foreground" />
            <h3 className="text-base font-bold text-foreground">Voice Mode</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-3 px-1">
            Let {aiName || "ATARA"} read your organized thoughts aloud in a natural, high-quality voice after each capture.
          </p>
          <div className="p-4 rounded-2xl bg-card border border-border/30 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">Auto-read after capture</p>
              <p className="text-sm text-muted-foreground">Premium high-quality voice · Plus & Premium</p>
            </div>
            <Switch checked={voiceMode} onCheckedChange={setVoiceMode} />
          </div>
        </div>

        {/* Persona */}
        <div>
          <h3 className="text-base font-bold text-foreground mb-1 px-1">Personality Persona</h3>
          <p className="text-sm text-muted-foreground mb-3 px-1">Pick a starting point — then fine-tune with the sliders below.</p>
          <PersonaSelector selected={personaId} onSelect={selectPersona} />
        </div>

        {/* Sliders */}
        <div>
          <div className="flex items-center justify-between mb-1 px-1">
            <h3 className="text-base font-bold text-foreground">Customize Personality</h3>
            {selectedPersona && customized && (
              <button
                type="button"
                onClick={resetToPreset}
                className="flex items-center gap-1 text-sm text-primary font-medium"
              >
                <RotateCcw className="w-3 h-3" />
                Reset to {selectedPersona.name}
              </button>
            )}
          </div>
          <p className="text-sm text-muted-foreground mb-4 px-1">
            {selectedPersona
              ? `Started from "${selectedPersona.name}" — adjust any slider to make it yours.`
              : "Drag the sliders to dial in your ideal personality."}
          </p>
          <div className="p-5 rounded-3xl bg-card border border-border/30 shadow-sm">
            <PersonalitySliders values={sliders} onChange={handleSliderChange} customized={customized} />
          </div>
        </div>

        {/* Save */}
        <Button onClick={handleSave} disabled={saving} className="w-full h-12 rounded-2xl">
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : saved ? <Check className="w-4 h-4 mr-2" /> : null}
          {saving ? "Saving..." : saved ? "Saved!" : "Save AI Preferences"}
        </Button>
      </div>
    </div>
  );
}