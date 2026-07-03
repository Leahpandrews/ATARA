export const personas = [
  {
    id: "therapist",
    name: "Therapist",
    emoji: "🧠",
    description: "Calm, reflective, helps keep you on track",
    sliders: { encouraging_direct: 25, funny_professional: 75, gentle_accountability: 25, talkative_concise: 45, emotional_logical: 40, casual_formal: 60 },
  },
  {
    id: "executive_assistant",
    name: "Executive Assistant",
    emoji: "💼",
    description: "Professional, uses Mr/Ms, business style",
    sliders: { encouraging_direct: 80, funny_professional: 90, gentle_accountability: 80, talkative_concise: 80, emotional_logical: 80, casual_formal: 90 },
  },
  {
    id: "best_friend",
    name: "Best Friend",
    emoji: "👯",
    description: "Casual, conversational, your confidant",
    sliders: { encouraging_direct: 30, funny_professional: 20, gentle_accountability: 35, talkative_concise: 25, emotional_logical: 40, casual_formal: 10 },
  },
  {
    id: "mom_dad",
    name: "Mom/Dad",
    emoji: "👪",
    description: "Uses 'sweetheart' & 'honey', reminds you to eat & drink water",
    sliders: { encouraging_direct: 40, funny_professional: 55, gentle_accountability: 65, talkative_concise: 35, emotional_logical: 45, casual_formal: 55 },
  },
  {
    id: "sarcastic_friend",
    name: "Sarcastic Friend",
    emoji: "😏",
    description: "Gives you a hard time when to-dos don't get done",
    sliders: { encouraging_direct: 75, funny_professional: 15, gentle_accountability: 80, talkative_concise: 30, emotional_logical: 55, casual_formal: 15 },
  },
  {
    id: "professor",
    name: "Professor",
    emoji: "📚",
    description: "Explains everything step by step, very clearly",
    sliders: { encouraging_direct: 65, funny_professional: 80, gentle_accountability: 55, talkative_concise: 15, emotional_logical: 80, casual_formal: 70 },
  },
  {
    id: "calm_guide",
    name: "Calm Guide",
    emoji: "🧘",
    description: "Slows everything down, creates calm in the chaos",
    sliders: { encouraging_direct: 30, funny_professional: 60, gentle_accountability: 30, talkative_concise: 45, emotional_logical: 50, casual_formal: 50 },
  },
];

export const sliderConfigs = [
  { key: "encouraging_direct", left: "Encouraging", right: "Direct" },
  { key: "funny_professional", left: "Funny", right: "Professional" },
  { key: "gentle_accountability", left: "Gentle", right: "Accountability" },
  { key: "talkative_concise", left: "Talkative", right: "Concise" },
  { key: "emotional_logical", left: "Emotional", right: "Logical" },
  { key: "casual_formal", left: "Casual", right: "Formal" },
];

export const voiceOptions = [
  { id: "river", name: "River", description: "Calm, neutral" },
  { id: "honey", name: "Honey", description: "Warm, soft" },
  { id: "sunny", name: "Sunny", description: "Bright, upbeat" },
  { id: "storm", name: "Storm", description: "Formal, authoritative" },
  { id: "spark", name: "Spark", description: "Energetic, quick" },
];

export function getPersona(id) {
  return personas.find((p) => p.id === id) || null;
}