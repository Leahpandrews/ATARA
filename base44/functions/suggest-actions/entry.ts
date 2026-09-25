// Suggest actions — server-side LLM call to backfill suggested actions for a
// thought. Not metered (free for all users) but must run behind a backend
// function per platform rules (Core integrations cannot be called from client).

import { createClientFromRequest } from "npm:@base44/sdk@0.8.49";

export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { thoughtId } = body;
    if (!thoughtId) return Response.json({ error: "thoughtId required" }, { status: 400 });

    // Read with user-scoped client (RLS ensures ownership)
    const thought = await base44.entities.BrainDump.get(thoughtId).catch(() => null);
    if (!thought) return Response.json({ error: "Thought not found" }, { status: 404 });

    const db = base44.asServiceRole;
    const res = await db.integrations.Core.InvokeLLM({
      prompt: `Suggest 1-2 concise, actionable next steps for this thought. Return JSON {actions: string[]}.\nTitle: ${thought.title || ""}\nContent: ${thought.content || ""}`,
      response_json_schema: {
        type: "object",
        properties: { actions: { type: "array", items: { type: "string" } } },
        required: ["actions"],
      },
    });

    const parsed = typeof res === "string" ? JSON.parse(res) : res;
    return Response.json({ actions: parsed.actions || [] });
  } catch (error) {
    console.error("suggest-actions error", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}