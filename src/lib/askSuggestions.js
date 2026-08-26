// Context-specific question suggestions for the "Ask ATARA" panel.
// Picks a primary pair based on the thought's place + heuristics, plus a
// small set of generally useful questions that always apply.

const GENERAL = [
  "Summarize this",
  "What do I need to do?",
  "What dates or commitments are mentioned?",
  "Is this related to anything else?",
  "Help me think this through",
  "Turn this into a plan",
];

const MEETING_WORDS = [
  "meeting", "call", "standup", "sync", "interview", "1:1",
  "one on one", "conference", "discussed", "we agreed", "team", "notes from",
];

export function suggestionsFor(thought) {
  const bt = thought?.brain_type;
  const content = (thought?.content || "").toLowerCase();
  const hasPhoto = !!thought?.photo_url;
  const isShort = (thought?.content || "").length < 120;
  const isMeeting =
    bt === "REMEMBER" && MEETING_WORDS.some((w) => content.includes(w));

  let primary;
  if (hasPhoto) {
    primary = ["What is important here?", "Are there dates or actions?"];
  } else if (bt === "DO") {
    primary = isShort
      ? ["When should I do this?", "Break this into steps"]
      : ["What are my action items?", "When should I do this?"];
  } else if (bt === "TRACK") {
    primary = ["How has this changed?", "Show related entries"];
  } else if (bt === "REMEMBER") {
    primary = isMeeting
      ? ["What did we decide?", "What are my action items?"]
      : ["What else have I saved about this?", "What is important here?"];
  } else if (bt === "THINK") {
    primary = ["Develop this idea", "What should I consider?"];
  } else {
    primary = ["Summarize this", "What do I need to do?"];
  }

  // De-dup against general pool, keep order, cap at 4 chips.
  const seen = new Set();
  const merged = [...primary, ...GENERAL].filter((q) => {
    if (seen.has(q)) return false;
    seen.add(q);
    return true;
  });
  return merged.slice(0, 4);
}