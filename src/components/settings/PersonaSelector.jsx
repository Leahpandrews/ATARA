import { Check } from "lucide-react";
import { personas } from "./aiPersonas";
import VoicePreviewButton from "./VoicePreviewButton";

export default function PersonaSelector({ selected, onSelect }) {
  return (
    <div className="space-y-2">
      {personas.map((p) => {
        const isActive = selected === p.id;
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onSelect(p)}
            className={`w-full flex items-start gap-3 p-4 rounded-2xl border transition-all text-left ${
              isActive
                ? "border-primary bg-primary/5 ring-1 ring-primary"
                : "border-border/40 bg-card hover:bg-muted/30"
            }`}
          >
            <div className="w-11 h-11 rounded-2xl bg-muted/50 flex items-center justify-center shrink-0 text-2xl">
              {p.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-foreground">{p.name}</p>
              <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{p.description}</p>
            </div>
            <VoicePreviewButton text={p.sample} rate={p.rate} pitch={p.pitch} preferredVoices={p.preferredVoices || []} />
            {isActive && (
              <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5 text-primary-foreground" />
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}