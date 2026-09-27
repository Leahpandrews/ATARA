// Ask ATARA — server-side gated LLM call for questions about a thought.
// Checks the user's ask_atara entitlement before invoking InvokeLLM, then
// records usage. The client-side canUse() is only a UX pre-check; this is
// the authoritative enforcement layer.

import { createClientFromRequest } from "npm:@base44/sdk@0.8.49";
import { reserveUsage } from "../../shared/entitlementCheck.ts";

export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { thoughtId, question } = body;
    if (!thoughtId || typeof question !== "string" || !question.trim() || question.length > 2000) {
      return Response.json({ error: "Invalid input" }, { status: 400 });
    }

    // Read the thought with user-scoped client (RLS ensures ownership)
    const thought = await base44.entities.BrainDump.get(thoughtId).catch(() => null);
    if (!thought) return Response.json({ error: "Thought not found" }, { status: 404 });

    const db = base44.asServiceRole;
    const reservation = await reserveUsage(db, user.id, "ask_atara", 1);
    if (!reservation.reserved) {
      return Response.json({ error: "limit_reached", reason: reservation.reason }, { status: 403 });
    }

    const actionsText = (thought.actions || "")
      .split("|||")
      .map((a: string) => a.trim())
      .filter(Boolean)
      .join("; ");

    const prompt = `You are ATARA, a thoughtful assistant helping the user reflect on a thought they captured in their second-brain app.

Thought title: ${thought.title || "(untitled)"}
Place: ${thought.brain_type || "—"}
Category: ${thought.category || "—"}
Tags: ${thought.tags || "—"}
Suggested actions: ${actionsText || "—"}
Content:
${thought.content || (thought.photo_url ? "(photo capture — no text)" : "(empty)")}

The user asks: "${question}"

Answer concisely and helpfully (2-4 sentences). If they ask for steps or a plan, use a short bulleted list. Only use information supported by the thought; don't invent facts.`;

    const res = await db.integrations.Core.InvokeLLM({ prompt });
    const answer = typeof res === "string" ? res : res?.answer || res?.text || JSON.stringify(res);

    return Response.json({ answer });
  } catch (error) {
    console.error("ask-atara error", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}