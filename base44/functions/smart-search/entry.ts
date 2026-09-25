// Smart Search — server-side gated LLM call for semantic search over thoughts.
// smart_search is a Plus-only feature (free plan gets 0 allowance). The client
// passes a corpus of thought snippets; the backend checks entitlement, calls
// InvokeLLM, records usage, and returns ranked match ids.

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
      content: String(item.content || "").slice(0, 300),
      tags: String(item.tags || "").slice(0, 100),
      category: String(item.category || "").slice(0, 100),
      brain_type: String(item.brain_type || "").slice(0, 20),
      summary: String(item.summary || "").slice(0, 200),
    }));

    const db = base44.asServiceRole;
    const check = await checkEntitlement(db, user.id, "smart_search");
    if (!check.allowed) {
      return Response.json({ error: "limit_reached", reason: check.reason }, { status: 403 });
    }

    const res = await db.integrations.Core.InvokeLLM({
      prompt: `You are a semantic search engine for a personal "Second Brain". The user typed a natural-language query. Return the ids of thoughts that match the query's meaning, ranked by relevance (most relevant first). Match by theme, topic, people, emotions, and intent — not just exact words. Only include genuinely relevant matches; if none match, return an empty list.

Query: "${query}"

Thoughts (JSON):
${JSON.stringify(trimmedCorpus)}`,
      response_json_schema: {
        type: "object",
        properties: {
          matches: { type: "array", items: { type: "string" } },
          reason: { type: "string" },
        },
        required: ["matches", "reason"],
      },
    });

    const data = typeof res === "string" ? JSON.parse(res) : res;
    await recordUsage(db, check.entitlement, "smart_search", 1);

    return Response.json({ matches: Array.isArray(data.matches) ? data.matches : [] });
  } catch (error) {
    console.error("smart-search error", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}