import { useTheme } from "@/hooks/useTheme";

/**
 * Mounts the theme application effect once at the App shell level so saved
 * theme_mode, theme_color and theme_font_size apply on every screen —
 * including routes outside the Layout (ThoughtDetail, Onboarding, Login, Register).
 * Renders nothing; purely a side-effect bearer.
 */
export default function ThemeScope() {
  useTheme();
  return null;
}