// Parse tracker input — server-side LLM call to parse free-text into a tracker
// entry (mood, symptom, or habit). Not metered (free for all users) but must
// run behind a backend function per platform rules.

import { createClientFromRequest } from "npm:@base44/sdk@0.8.49";

export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { text } = body;
    if (typeof text !== "string" || !text.trim() || text.length > 2000) {
      return Response.json({ error: "Invalid input" }, { status: 400 });
    }

    const db = base44.asServiceRole;
    const res = await db.integrations.Core.InvokeLLM({
      prompt: `You are an assistant for a personal wellness tracker app. Parse the user's input and determine which tracker it belongs to.

User's input: "${text}"

Respond with JSON:
- tracker: one of "mood", "symptom", or "habit"
- For mood: { tracker: "mood", mood: string (label like "Great","Good","Okay","Low","Tough"), rating: number 1-5, notes: string }
- For symptom: { tracker: "symptom", symptom: string, severity: number 1-5, notes: string }
- For habit: { tracker: "habit", habit_name: string, action: "check" | "add" }

Examples:
- "I'm feeling great today" → mood, Great, 5
- "I have a mild headache" → symptom, headache, 2
- "I did my morning run" → habit check, morning run
- "Add a habit called drink water" → habit add, drink water
- "Feeling anxious, pretty strong" → symptom, anxiety, 4`,
      response_json_schema: {
        type: "object",
        properties: {
          tracker: { type: "string", enum: ["mood", "symptom", "habit"] },
          mood: { type: "string" },
          rating: { type: "number" },
          notes: { type: "string" },
          symptom: { type: "string" },
          severity: { type: "number" },
          habit_name: { type: "string" },
          action: { type: "string", enum: ["check", "add"] },
        },
        required: ["tracker"],
      },
    });

    const parsed = typeof res === "string" ? JSON.parse(res) : res;
    return Response.json({ parsed });
  } catch (error) {
    console.error("parse-tracker-input error", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}