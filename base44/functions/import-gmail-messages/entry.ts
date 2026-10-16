// Gmail Import — fetches starred emails from the user's Gmail, dedupes by
// message ID, and creates a BrainDump thought for each with AI organization.
// Uses capture_source="email_forward" and external_source_id=Gmail message ID.
//
// POST body: {} (no params — uses the current app user's Gmail connection)
// Returns: { imported, deduped, failed, total }

import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";

const GMAIL_ID = "6ad26fdafaa101d7612e2549";
const MAX_MESSAGES = 20;
const CONTENT_LIMIT = 5000;

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    // Get the user's Gmail connection
    let accessToken: string;
    try {
      ({ accessToken } = await base44.asServiceRole.connectors.getCurrentAppUserConnection(GMAIL_ID));
    } catch (e) {
      return Response.json({ error: "gmail_not_connected" }, { status: 401 });
    }
    if (!accessToken) return Response.json({ error: "gmail_not_connected" }, { status: 401 });

    const authHeader = { Authorization: `Bearer ${accessToken}` };

    // List starred messages
    const listRes = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=is:starred&maxResults=${MAX_MESSAGES}`,
      { headers: authHeader, signal: AbortSignal.timeout(15000) }
    );
    if (!listRes.ok) {
      return Response.json({ error: "gmail_api_error" }, { status: 502 });
    }
    const listData = await listRes.json();
    const messages = listData.messages || [];

    if (messages.length === 0) {
      return Response.json({ imported: 0, deduped: 0, failed: 0, total: 0, message: "No starred emails found. Star emails in Gmail to import them." });
    }

    // Fetch full message details in parallel batches of 6
    const messageDetails: any[] = [];
    for (let i = 0; i < messages.length; i += 6) {
      const batch = messages.slice(i, i + 6);
      const results = await Promise.allSettled(
        batch.map((m: any) =>
          fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=full`, {
            headers: authHeader,
            signal: AbortSignal.timeout(15000),
          }).then((r) => r.json())
        )
      );
      for (const r of results) {
        if (r.status === "fulfilled" && r.value) messageDetails.push(r.value);
      }
    }

    // Extract subject, from, date, body from each message
    const emails = messageDetails.map((msg) => {
      const headers: Record<string, string> = {};
      (msg.payload?.headers || []).forEach((h: any) => {
        headers[h.name.toLowerCase()] = h.value;
      });
      return {
        id: msg.id,
        subject: headers["subject"] || "(no subject)",
        from: headers["from"] || "",
        date: headers["date"] || "",
        body: extractBody(msg.payload).slice(0, CONTENT_LIMIT),
      };
    });

    // Dedup by Gmail message ID
    const messageIds = emails.map((e) => e.id);
    let existingIds = new Set<string>();
    try {
      const existing = await base44.entities.BrainDump.filter({
        external_source_id: { $in: messageIds },
      });
      (existing || []).forEach((e: any) => {
        if (e.external_source_id) existingIds.add(e.external_source_id);
      });
    } catch (e) {
      // non-fatal — proceed without dedup
    }

    const newEmails = emails.filter((e) => !existingIds.has(e.id));
    const dedupedCount = emails.length - newEmails.length;

    if (newEmails.length === 0) {
      return Response.json({
        imported: 0,
        deduped: dedupedCount,
        failed: 0,
        total: emails.length,
        message: "All starred emails were already imported.",
      });
    }

    // Get user's categories for AI organization
    const cats = await base44.entities.ThoughtCategory.list();
    const categoryNames = (cats || []).map((c: any) => c.name).filter(Boolean);

    // AI organize
    const organized = await organizeEmails(base44.asServiceRole, newEmails, categoryNames);

    // Create BrainDump records
    let imported = 0;
    let failed = 0;
    const now = new Date().toISOString();

    for (let i = 0; i < newEmails.length; i++) {
      const email = newEmails[i];
      const org = organized[i] || {};
      try {
        const content = `From: ${email.from}\nDate: ${email.date}\n\n${email.body}`;
        await base44.entities.BrainDump.create({
          title: org.title || email.subject,
          content: content.slice(0, CONTENT_LIMIT),
          brain_type: org.brain_type || "THINK",
          category: org.category || "",
          tags: (org.tags || []).join(", "),
          ai_summary: org.summary || "",
          capture_source: "email_forward",
          external_source_id: email.id,
          processing_status: "confirmed",
          original_content: content.slice(0, CONTENT_LIMIT * 2),
          last_saved_at: now,
          source_context: JSON.stringify({ import_source: "gmail", imported_at: now, from: email.from, date: email.date }),
        });
        imported++;
      } catch (e) {
        console.error("Failed to create BrainDump for email", email.id, e);
        failed++;
      }
    }

    return Response.json({
      imported,
      deduped: dedupedCount,
      failed,
      total: emails.length,
    });
  } catch (error) {
    console.error("import-gmail-messages error", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

// Extract text body from Gmail message payload (recursively walks multipart)
function extractBody(payload: any): string {
  if (!payload) return "";

  if (payload.body && payload.body.data) {
    const mimeType = payload.mimeType || "";
    if (mimeType === "text/plain") {
      return atob(payload.body.data.replace(/-/g, "+").replace(/_/g, "/"));
    }
    if (mimeType === "text/html") {
      const decoded = atob(payload.body.data.replace(/-/g, "+").replace(/_/g, "/"));
      return decoded
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/\s+/g, " ")
        .trim();
    }
  }

  if (payload.parts) {
    // Prefer text/plain over text/html
    for (const part of payload.parts) {
      if (part.mimeType === "text/plain" && part.body?.data) {
        return atob(part.body.data.replace(/-/g, "+").replace(/_/g, "/"));
      }
    }
    for (const part of payload.parts) {
      const body = extractBody(part);
      if (body) return body;
    }
  }

  return "";
}

// AI organize emails in a single LLM call
async function organizeEmails(db: any, emails: any[], categories: string[]) {
  const items = emails.map((e, i) => ({
    index: i,
    subject: (e.subject || "").slice(0, 100),
    from: (e.from || "").slice(0, 100),
    preview: (e.body || "").slice(0, 800),
  }));

  const prompt = `You are an AI assistant for a "Second Brain" app called ATARA. The user imported ${emails.length} starred emails from Gmail. For each email, determine which "brain" it belongs to and organize it.

User's categories: ${categories.length ? categories.join(", ") : "(none yet)"}

Emails:
${JSON.stringify(items, null, 2)}

For each email, respond with a JSON object containing a "results" array where each element has:
- index: the email index (0-based)
- brain_type: one of "THINK" (ideas/creative/brainstorming), "DO" (tasks/reminders/planning), "REMEMBER" (memories/milestones/personal), or "TRACK" (things monitored over time)
- title: a short, clean title (max 60 chars)
- summary: a one-sentence summary of what the email is about
- tags: an array of 2-3 short tags
- category: the single best-fitting category from the user's categories, or empty string if none fit`;

  const response_json_schema = {
    type: "object",
    properties: {
      results: {
        type: "array",
        items: {
          type: "object",
          properties: {
            index: { type: "number" },
            brain_type: { type: "string", enum: ["THINK", "DO", "REMEMBER", "TRACK"] },
            title: { type: "string" },
            summary: { type: "string" },
            tags: { type: "array", items: { type: "string" } },
            category: { type: "string" },
          },
          required: ["index", "brain_type", "title", "summary", "tags", "category"],
        },
      },
    },
    required: ["results"],
  };

  try {
    const llmRes = await db.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema,
    });
    const parsed = typeof llmRes === "string" ? JSON.parse(llmRes) : llmRes;
    const organized = parsed.results || [];

    return emails.map((e, i) => {
      const org = organized.find((o: any) => o.index === i) || {};
      return {
        title: org.title || e.subject,
        brain_type: org.brain_type || "THINK",
        category: org.category || "",
        tags: org.tags || [],
        summary: org.summary || "",
      };
    });
  } catch (e) {
    console.error("Email organize failed", e);
    return emails.map((e) => ({
      title: e.subject,
      brain_type: "THINK",
      category: "",
      tags: [],
      summary: "",
    }));
  }
}