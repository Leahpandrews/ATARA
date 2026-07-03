import { Slider } from "@/components/ui/slider";
import { sliderConfigs } from "./aiPersonas";

export default function PersonalitySliders({ values, onChange, customized }) {
  const handleChange = (key, val) => {
    onChange({ ...values, [key]: val[0] });
  };

  return (
    <div className="space-y-5">
      {sliderConfigs.map((cfg) => {
        const val = values[cfg.key] ?? 50;
        return (
          <div key={cfg.key}>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-xs font-semibold ${val <= 40 ? "text-primary" : "text-muted-foreground"}`}>
                {cfg.left}
              </span>
              <span className={`text-xs font-semibold ${val >= 60 ? "text-primary" : "text-muted-foreground"}`}>
                {cfg.right}
              </span>
            </div>
            <Slider
              value={[val]}
              onValueChange={(v) => handleChange(cfg.key, v)}
              min={0}
              max={100}
              step={5}
              className="py-1"
            />
          </div>
        );
      })}
      {customized && (
        <p className="text-xs text-primary font-medium">
          ✨ Customized from preset — your sliders are tuned to your preference.
        </p>
      )}
    </div>
  );
}