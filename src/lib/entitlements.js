// Plan limits and feature definitions for ATARA Free vs Plus.
// Metered features carry a numeric monthly allowance on Free (Infinity on Plus).
// Plus-only features are gated by plan, not usage.

export const PLAN_LIMITS = {
  free: {
    ask_atara: 40,
    voice_seconds: 1800, // 30 minutes
    photo_doc: 5,
    weekly_review: 1,
    smart_search: 0,
  },
  plus: {
    ask_atara: 200,
    voice_seconds: 7200, // 2 hours
    photo_doc: 50,
    weekly_review: 4,
    smart_search: Infinity,
  },
  premium: {
    ask_atara: Infinity,
    voice_seconds: Infinity,
    photo_doc: Infinity,
    weekly_review: Infinity,
    smart_search: Infinity,
  },
};

// Features available only on Plus (not metered — hard gate by plan).
export const PLUS_ONLY_FEATURES = [
  "smart_search",
  "recurring_reminders",
  "premium_themes",
  "multiple_integrations",
  "today_focus_ai",
  "voice_mode",
  "custom_folders",
];

export const FEATURE_LABELS = {
  ask_atara: "Ask ATARA",
  voice_seconds: "Voice capture",
  photo_doc: "Photo & file analysis",
  weekly_review: "Weekly Review",
  smart_search: "Smart Search",
  recurring_reminders: "Recurring reminders",
  premium_themes: "Premium themes",
  multiple_integrations: "Multiple integrations",
  today_focus_ai: "AI Today's Focus",
  voice_mode: "Voice Mode",
  custom_folders: "Custom folders",
};

export const METERED_FEATURES = ["ask_atara", "voice_seconds", "photo_doc", "weekly_review", "smart_search"];