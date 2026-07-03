import { useState, useEffect } from "react";
import { Loader2, Check, Bot, Volume2, RotateCcw } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import SettingsSubHeader from "@/components/settings/SettingsSubHeader";
import PersonaSelector from "@/components/settings/PersonaSelector";
import PersonalitySliders from "@/components/settings/PersonalitySliders";
import VoicePreviewButton from "@/components/settings/VoicePreviewButton";
import { personas, voiceOptions, getPersona, sliderConfigs } from "@/components/settings/aiPersonas";

const defaultSliders = Object.fromEntries(sliderConfigs.map((s) => [s.key, 50]));

export default function SettingsAI() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [aiName, setAiName] = useState("");
  const [personaId, setPersonaId] = useState("");
  const [voice, setVoice] = useState("river");
  const [sliders, setSliders] = useState(defaultSliders);
  const [customized, setCustomized] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setAiName(me.ai_name || "");
        setPersonaId(me.ai_persona || "");
        setVoice(me.ai_voice || "river");
        if (me.ai_personality_sliders) {
          setSliders({ ...defaultSliders, ...me.ai_personality_sliders });
        } else if (me.ai_persona) {
          const p = getPersona(me.ai_persona);
          if (p) setSliders({ ...p.sliders });
        }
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
        ai_personality_sliders: sliders,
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
        {/* Name */}
        <div>
          <h3 className="text-base font-bold text-foreground mb-3 px-1">Assistant Name</h3>
          <div className="relative">
            <Bot className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={aiName}
              onChange={(e) => setAiName(e.target.value)}
              placeholder="e.g. Jarvis, Pixie..."
              className="pl-10 h-12 rounded-2xl"
            />
          </div>
        </div>

        {/* Voice */}
        <div>
          <h3 className="text-base font-bold text-foreground mb-1 px-1">Voice</h3>
          <p className="text-xs text-muted-foreground mb-3 px-1">How your AI sounds when speaking aloud.</p>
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
                  <p className="text-xs text-muted-foreground">{v.description}</p>
                </div>
                <VoicePreviewButton text={v.sample} rate={v.rate} pitch={v.pitch} preferredVoices={v.preferredVoices || []} />
              </button>
            ))}
          </div>
        </div>

        {/* Persona */}
        <div>
          <h3 className="text-base font-bold text-foreground mb-1 px-1">Personality Persona</h3>
          <p className="text-xs text-muted-foreground mb-3 px-1">Pick a starting point — then fine-tune with the sliders below.</p>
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
                className="flex items-center gap-1 text-xs text-primary font-medium"
              >
                <RotateCcw className="w-3 h-3" />
                Reset to {selectedPersona.name}
              </button>
            )}
          </div>
          <p className="text-xs text-muted-foreground mb-4 px-1">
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