export const colorSchemes = [
  {
    id: "sage",
    name: "Sage",
    description: "Calm teal-green",
    swatch: "hsl(170, 18%, 44%)",
    light: { primary: "170 18% 44%", accent: "168 25% 47%", ring: "168 25% 47%" },
    dark: { primary: "170 20% 50%", accent: "168 25% 52%", ring: "168 25% 52%" },
  },
  {
    id: "ocean",
    name: "Ocean",
    description: "Deep blue",
    swatch: "hsl(210, 80%, 50%)",
    light: { primary: "210 80% 50%", accent: "200 70% 48%", ring: "200 70% 48%" },
    dark: { primary: "210 80% 58%", accent: "200 70% 55%", ring: "200 70% 55%" },
  },
  {
    id: "coral",
    name: "Coral",
    description: "Warm orange-red",
    swatch: "hsl(12, 76%, 56%)",
    light: { primary: "12 76% 56%", accent: "18 70% 52%", ring: "18 70% 52%" },
    dark: { primary: "12 76% 62%", accent: "18 70% 58%", ring: "18 70% 58%" },
  },
  {
    id: "lavender",
    name: "Lavender",
    description: "Soft purple",
    swatch: "hsl(265, 60%, 58%)",
    light: { primary: "265 60% 58%", accent: "255 55% 55%", ring: "255 55% 55%" },
    dark: { primary: "265 60% 65%", accent: "255 55% 62%", ring: "255 55% 62%" },
  },
  {
    id: "sunset",
    name: "Sunset",
    description: "Rosy pink",
    swatch: "hsl(340, 75%, 56%)",
    light: { primary: "340 75% 56%", accent: "330 70% 55%", ring: "330 70% 55%" },
    dark: { primary: "340 75% 63%", accent: "330 70% 62%", ring: "330 70% 62%" },
  },
  {
    id: "forest",
    name: "Forest",
    description: "Deep green",
    swatch: "hsl(145, 50%, 38%)",
    light: { primary: "145 50% 38%", accent: "140 45% 42%", ring: "140 45% 42%" },
    dark: { primary: "145 50% 48%", accent: "140 45% 52%", ring: "140 45% 52%" },
  },
  {
    id: "mono",
    name: "Mono",
    description: "Minimal grayscale",
    swatch: "hsl(0, 0%, 35%)",
    light: { primary: "0 0% 35%", accent: "0 0% 40%", ring: "0 0% 40%" },
    dark: { primary: "0 0% 55%", accent: "0 0% 60%", ring: "0 0% 60%" },
  },
];

export const fontOptions = [
  {
    id: "system",
    name: "System",
    description: "Clean default",
    heading: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    body: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    sample: "The quick brown fox",
  },
  {
    id: "inter",
    name: "Inter",
    description: "Modern & crisp",
    heading: "'Inter', sans-serif",
    body: "'Inter', sans-serif",
    sample: "The quick brown fox",
  },
  {
    id: "poppins",
    name: "Poppins",
    description: "Rounded & friendly",
    heading: "'Poppins', sans-serif",
    body: "'Poppins', sans-serif",
    sample: "The quick brown fox",
  },
  {
    id: "lora",
    name: "Lora",
    description: "Elegant serif",
    heading: "'Lora', Georgia, serif",
    body: "'Lora', Georgia, serif",
    sample: "The quick brown fox",
  },
  {
    id: "mono",
    name: "DM Mono",
    description: "Techy monospace",
    heading: "'DM Mono', monospace",
    body: "'DM Mono', monospace",
    sample: "The quick brown fox",
  },
];

export const getColorScheme = (id) => colorSchemes.find((c) => c.id === id) || colorSchemes[0];
export const getFontOption = (id) => fontOptions.find((f) => f.id === id) || fontOptions[0];