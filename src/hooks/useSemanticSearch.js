import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";

/**
 * Semantic search over the user's brain dumps using an LLM.
 * Given a natural-language query, returns ranked thought ids that match by meaning.
 */
export function useSemanticSearch(dumps, query, enabled) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const reqId = useRef(0);

  useEffect(() => {
    if (!enabled || !query.trim() || !dumps?.length) {
      setResults([]);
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
          content: (d.content || "").slice(0, 280),
          tags: d.tags || "",
          category: d.category || "",
          brain_type: d.brain_type || "",
          summary: (d.ai_summary || "").slice(0, 160),
        }));

        const res = await base44.functions.invoke("smart-search", { query, corpus });

        if (id !== reqId.current) return;
        const data = res?.data;
        setResults(Array.isArray(data?.matches) ? data.matches : []);
      } catch (e) {
        if (id === reqId.current) setResults([]);
      } finally {
        if (id === reqId.current) setLoading(false);
      }
    })();
  }, [enabled, query, dumps]);

  return { results, loading };
}