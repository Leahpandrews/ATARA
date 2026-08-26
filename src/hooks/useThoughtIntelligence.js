import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";

export const INTENT_LABELS = {
  retrieval: "Retrieval",
  summary: "Synthesis",
  decisions: "Decisions",
  commitments: "Open commitments",
  patterns: "Patterns",
};

/**
 * Cross-thought intelligence over the user's brain dumps.
 * Same search bar, but the LLM classifies intent:
 *   - retrieval  → ranked matching thought ids (find / show me)
 *   - synthesis  → a sourced answer across thoughts, plus the supporting ids
 *                 (summarize / what did I decide / what am I forgetting /
 *                  what keeps coming up)
 */
export function useThoughtIntelligence(dumps, query, enabled) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const reqId = useRef(0);

  useEffect(() => {
    if (!enabled || !query.trim() || !dumps?.length) {
      setData(null);
      setLoading(false);
      return;
    }
    const id = ++reqId.current;
    setLoading(true);

    (async () => {
      try {
        const corpus = dumps.map((d) => ({
          id: d.id,
          title: d.title || "",
          content: (d.content || "").slice(0, 400),
          tags: d.tags || "",
          category: d.category || "",
          brain_type: d.brain_type || "",
          summary: (d.ai_summary || "").slice(0, 200),
          actions: (d.actions || "").slice(0, 200),
          created: d.created_date || "",
        }));

        const res = await base44.integrations.Core.InvokeLLM({
          prompt: `You are the intelligence layer of a personal "Second Brain" app called ATARA. The user typed a natural-language query into their search bar.

First classify the user's intent into exactly one of:
- "retrieval" — they want to FIND or SEE matching thoughts (e.g. "show me", "find", "everything about X").
- "summary" — they want a SYNTHESIS across thoughts (e.g. "summarize", "sum up", "what's the big picture").
- "decisions" — they want to know what they've DECIDED (e.g. "what did I decide", "what have we agreed on").
- "commitments" — they want to know what's UNFINISHED or forgotten (e.g. "what am I forgetting", "what's open", "what's unresolved").
- "patterns" — they want RECURRING themes (e.g. "what keeps coming up", "what do I keep thinking about but not acting on").

Then:
- For "retrieval": return the ids of thoughts that match the query's meaning, ranked by relevance (most relevant first). Match by theme, topic, people, emotions, and intent — not just exact words. Only include genuinely relevant matches; if none match, return an empty list. Set answer to null.
- For every other intent: read the relevant thoughts TOGETHER, reason across them, and produce a concise, sourced synthesis. Distinguish decisions from ideas, surface contradictions and unresolved items, and tie every claim back to the source thought ids. Only use information present in the provided thoughts — never invent. If nothing relevant exists, return an empty matches list and a null answer.

Return JSON with: intent, matches (array of thought ids — for retrieval these are the ranked results; for synthesis these are the supporting source thoughts), answer (the synthesis text, or null for retrieval), sourceCount (number of thoughts the answer is based on, or null for retrieval).

Query: "${query}"

Thoughts (JSON):
${JSON.stringify(corpus)}`,
          response_json_schema: {
            type: "object",
            properties: {
              intent: {
                type: "string",
                enum: ["retrieval", "summary", "decisions", "commitments", "patterns"],
              },
              matches: { type: "array", items: { type: "string" } },
              answer: { type: "string" },
              sourceCount: { type: "number" },
            },
            required: ["intent", "matches", "answer"],
          },
        });

        if (id !== reqId.current) return;
        const parsed = typeof res === "string" ? JSON.parse(res) : res;
        const answer =
          parsed.answer && parsed.answer !== "null" && parsed.answer.trim()
            ? parsed.answer.trim()
            : null;
        setData({
          intent: parsed.intent || "retrieval",
          matches: Array.isArray(parsed.matches) ? parsed.matches : [],
          answer,
          sourceCount: parsed.sourceCount != null ? parsed.sourceCount : null,
        });
      } catch (e) {
        if (id === reqId.current) setData(null);
      } finally {
        if (id === reqId.current) setLoading(false);
      }
    })();
  }, [enabled, query, dumps]);

  return { data, loading };
}