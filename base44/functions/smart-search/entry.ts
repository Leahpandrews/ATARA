// Smart Search — server-side gated LLM call for semantic search and cross-thought
// intelligence. smart_search is a Plus-only feature (free plan gets 0 allowance).
// The client passes a corpus of thought snippets; the backend checks entitlement,
// calls InvokeLLM with the full intelligence prompt (intent classification +
// retrieval/synthesis), records usage, and returns the result.

import { createClientFromRequest } from "npm:@base44/sdk@0.8.49";
import { checkEntitlement, recordUsage } from "../../shared/entitlementCheck.ts";

const MAX_CORPUS = 200;

export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { query, corpus } = body;
    if (typeof query !== "string" || !query.trim() || query.length > 1000) {
      return Response.json({ error: "Invalid query" }, { status: 400 });
    }
    if (!Array.isArray(corpus) || corpus.length === 0) {
      return Response.json({ error: "Corpus required" }, { status: 400 });
    }

    // Defense-in-depth: limit corpus size and truncate fields server-side
    const trimmedCorpus = corpus.slice(0, MAX_CORPUS).map((item: any) => ({
      id: String(item.id || "").slice(0, 100),
      title: String(item.title || "").slice(0, 200),
      content: String(item.content || "").slice(0, 400),
      tags: String(item.tags || "").slice(0, 100),
      category: String(item.category || "").slice(0, 100),
      brain_type: String(item.brain_type || "").slice(0, 20),
      summary: String(item.summary || "").slice(0, 200),
      actions: String(item.actions || "").slice(0, 200),
      created: String(item.created || "").slice(0, 40),
    }));

    const db = base44.asServiceRole;
    const check = await checkEntitlement(db, user.id, "smart_search");
    if (!check.allowed) {
      return Response.json({ error: "limit_reached", reason: check.reason }, { status: 403 });
    }

    const res = await db.integrations.Core.InvokeLLM({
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
${JSON.stringify(trimmedCorpus)}`,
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

    const data = typeof res === "string" ? JSON.parse(res) : res;
    await recordUsage(db, check.entitlement, "smart_search", 1);

    return Response.json({
      intent: data.intent || "retrieval",
      matches: Array.isArray(data.matches) ? data.matches : [],
      answer: data.answer && data.answer !== "null" && String(data.answer).trim() ? String(data.answer).trim() : null,
      sourceCount: data.sourceCount != null ? data.sourceCount : null,
    });
  } catch (error) {
    console.error("smart-search error", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}