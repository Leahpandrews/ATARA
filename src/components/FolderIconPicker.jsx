import { useState } from "react";
import { EMOJI_GROUPS, ICON_KEYS, ICON_META } from "./folderIcons";

/**
 * Fixed curated picker for folder graphics — emojis + illustrated icons.
 * Controlled: pass current `value` and `onChange`.
 */
export default function FolderIconPicker({ value, onChange }) {
  const [tab, setTab] = useState(value && value.startsWith("icon:") ? "icons" : "emojis");

  return (
    <div>
      <div className="flex gap-2 mb-3">
        {["emojis", "icons"].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              tab === t ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
            }`}
          >
            {t === "emojis" ? "Emojis" : "Icons"}
          </button>
        ))}
      </div>

      <div className="max-h-56 overflow-y-auto no-scrollbar -mx-1 px-1">
        {tab === "emojis" ? (
          <div className="space-y-3">
            {EMOJI_GROUPS.map((g) => (
              <div key={g.label}>
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">
                  {g.label}
                </p>
                <div className="grid grid-cols-8 gap-1.5">
                  {g.emojis.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => onChange(em)}
                      className={`h-9 rounded-xl text-lg flex items-center justify-center transition-colors ${
                        value === em ? "bg-primary/15 ring-2 ring-primary" : "hover:bg-muted"
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-6 gap-2">
            {ICON_KEYS.map((k) => {
              const meta = ICON_META[k];
              const Icon = meta.Icon;
              const v = `icon:${k}`;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => onChange(v)}
                  className={`h-12 rounded-2xl flex items-center justify-center transition-all ${meta.bg} ${
                    value === v ? "ring-2 ring-primary" : ""
                  }`}
                >
                  <Icon className={`w-5 h-5 ${meta.color}`} />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}