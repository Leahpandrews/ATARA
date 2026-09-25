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

        const res = await base44.functions.invoke("smart-search", { query, corpus });

        if (id !== reqId.current) return;
        const data = res?.data;
        setData({
          intent: data?.intent || "retrieval",
          matches: Array.isArray(data?.matches) ? data.matches : [],
          answer: data?.answer || null,
          sourceCount: data?.sourceCount != null ? data.sourceCount : null,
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