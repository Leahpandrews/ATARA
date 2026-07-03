import { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { getColorScheme, getFontOption } from "@/components/settings/themePresets";

function applyColor(scheme, isDark) {
  const root = document.documentElement;
  const vars = isDark ? scheme.dark : scheme.light;
  root.style.setProperty("--primary", vars.primary);
  root.style.setProperty("--accent", vars.accent);
  root.style.setProperty("--ring", vars.ring);
}

function applyMode(mode) {
  const root = document.documentElement;
  let isDark;
  if (mode === "dark") {
    isDark = true;
  } else if (mode === "light") {
    isDark = false;
  } else {
    isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  root.classList.toggle("dark", isDark);
  return isDark;
}

function applyFont(font) {
  const root = document.documentElement;
  root.style.setProperty("--font-heading", font.heading);
  root.style.setProperty("--font-body", font.body);
}

export function useTheme() {
  useEffect(() => {
    let cleanup;
    (async () => {
      let mode = "light";
      let colorId = "sage";
      let fontId = "system";

      try {
        const me = await base44.auth.me();
        mode = me.theme_mode || "light";
        colorId = me.theme_color || "sage";
        fontId = me.theme_font || "system";
      } catch (e) {}

      const scheme = getColorScheme(colorId);
      const font = getFontOption(fontId);

      applyFont(font);

      const apply = () => {
        const isDark = applyMode(mode);
        applyColor(scheme, isDark);
      };
      apply();

      if (mode === "system") {
        const mq = window.matchMedia("(prefers-color-scheme: dark)");
        mq.addEventListener("change", apply);
        cleanup = () => mq.removeEventListener("change", apply);
      }
    })();
    return () => cleanup?.();
  }, []);
}