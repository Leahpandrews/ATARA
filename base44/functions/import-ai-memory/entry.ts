// AI Memory Import — parses exported conversations from ChatGPT, Claude, and
// other AI tools, then ingests each one as a BrainDump thought with AI organization.
// Metered under photo_doc (same limits as image/file analysis) per the product
// decision: 1 import = 1 photo_doc credit, available on the free tier.
//
// POST body: { file_url: string (signed URL), file_name?: string }
// Returns: { imported, deduped, failed, total, source }

import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import { reserveUsage } from "../../shared/entitlementCheck.ts";

const MAX_CONVERSATIONS = 50;
const BATCH_SIZE = 20;
const CONTENT_LIMIT = 5000;

export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { file_url, file_name } = body;
    if (!file_url || typeof file_url !== "string") {
      return Response.json({ error: "No file URL provided" }, { status: 400 });
    }

    // Reserve 1 photo_doc usage — same limits as image/file analysis.
    const reservation = await reserveUsage(base44.asServiceRole, user.id, "photo_doc", 1);
    if (!reservation.reserved) {
      return Response.json({ error: "limit_reached", reason: reservation.reason }, { status: 403 });
    }

    const db = base44.asServiceRole;

    // Extract conversations from the uploaded file using AI-powered extraction.
    let extractRes;
    try {
      extractRes = await db.integrations.Core.ExtractDataFromUploadedFile({
        file_url,
        json_schema: {
          type: "object",
          properties: {
            source: { type: "string", description: "Which AI tool this export is from: chatgpt, claude, gemini, perplexity, or unknown" },
            conversations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "string", description: "Unique conversation ID from the export, or empty string if none" },
                  title: { type: "string", description: "Conversation title or short summary" },
                  content: { type: "string", description: "Full conversation text with user and assistant messages concatenated" },
                },
                required: ["title", "content"],
              },
            },
          },
          required: ["conversations"],
        },
      });
    } catch (e) {
      return Response.json(
        { error: "Could not read this file. Make sure it's a valid JSON or text export from ChatGPT, Claude, or another AI tool." },
        { status: 400 }
      );
    }

    if (!extractRes || extractRes.status !== "success") {
      return Response.json(
        { error: "Could not parse conversations from this file. If this is a ChatGPT export, unzip it first and upload the conversations.json file inside." },
        { status: 400 }
      );
    }

    const output = extractRes.output;
    let conversations: any[] = [];
    let source = "unknown";

    if (Array.isArray(output)) {
      conversations = output;
    } else if (output && typeof output === "object") {
      conversations = output.conversations || [];
      source = output.source || "unknown";
    }

    if (!conversations.length) {
      return Response.json({ error: "No conversations found in this file." }, { status: 400 });
    }

    conversations = conversations.slice(0, MAX_CONVERSATIONS);

    // Generate stable IDs for conversations without one (for dedup).
    conversations = conversations.map((c, i) => ({
      ...c,
      id: c.id || `import_${source}_${i}_${(c.title || "untitled").slice(0, 30).replace(/\s+/g, "_").toLowerCase()}`,
    }));

    // Get user's categories for AI organization.
    const cats = await base44.entities.ThoughtCategory.list();
    const categoryNames = (cats || []).map((c: any) => c.name).filter(Boolean);

    // Dedup: skip conversations the user already imported.
    const conversationIds = conversations.map((c) => c.id).filter(Boolean);
    let existingIds = new Set<string>();
    if (conversationIds.length) {
      try {
        const existing = await base44.entities.BrainDump.filter({
          external_source_id: { $in: conversationIds },
        });
        (existing || []).forEach((e: any) => {
          if (e.external_source_id) existingIds.add(e.external_source_id);
        });
      } catch (e) {
        // non-fatal — proceed without dedup
      }
    }

    const newConversations = conversations.filter((c) => !existingIds.has(c.id));
    const dedupedCount = conversations.length - newConversations.length;

    if (!newConversations.length) {
      return Response.json({
        imported: 0,
        deduped: dedupedCount,
        failed: 0,
        total: conversations.length,
        source,
        message: "All conversations were already imported.",
      });
    }

    // Batch-organize: one LLM call per batch of BATCH_SIZE conversations.
    const batches: any[][] = [];
    for (let i = 0; i < newConversations.length; i += BATCH_SIZE) {
      batches.push(newConversations.slice(i, i + BATCH_SIZE));
    }

    const allOrganized: any[] = [];
    for (const batch of batches) {
      const batchResults = await organizeBatch(db, batch, categoryNames, source);
      allOrganized.push(...batchResults);
    }

    // Create BrainDump records (user-scoped client → RLS applies, records owned by user).
    let imported = 0;
    let failed = 0;
    const now = new Date().toISOString();

    for (let i = 0; i < newConversations.length; i++) {
      const conv = newConversations[i];
      const org = allOrganized[i] || {};
      try {
        await base44.entities.BrainDump.create({
          title: org.title || conv.title || "Imported conversation",
          content: (conv.content || "").slice(0, CONTENT_LIMIT),
          brain_type: org.brain_type || "THINK",
          category: org.category || "",
          tags: (org.tags || []).join(", "),
          ai_summary: org.summary || "",
          capture_source: "other",
          external_source_id: conv.id || "",
          processing_status: "confirmed",
          original_content: (conv.content || "").slice(0, CONTENT_LIMIT * 2),
          last_saved_at: now,
          source_context: JSON.stringify({ import_source: source, imported_at: now, file_name: file_name || "" }),
        });
        imported++;
      } catch (e) {
        console.error("Failed to create BrainDump for conversation", conv.id, e);
        failed++;
      }
    }

    return Response.json({
      imported,
      deduped: dedupedCount,
      failed,
      total: conversations.length,
      source,
    });
  } catch (error) {
    console.error("import-ai-memory error", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

// Organizes a batch of conversations in a single LLM call — assigns brain type,
// title, summary, tags, and category to each conversation.
async function organizeBatch(db: any, conversations: any[], categories: string[], source: string) {
  const items = conversations.map((c, i) => ({
    index: i,
    title: (c.title || "Untitled").slice(0, 100),
    preview: (c.content || "").slice(0, 800),
  }));

  const prompt = `You are an AI assistant for a "Second Brain" app called ATARA. The user imported ${conversations.length} conversations from ${source}. For each conversation, determine which "brain" it belongs to and organize it.

User's categories: ${categories.length ? categories.join(", ") : "(none yet)"}

Conversations:
${JSON.stringify(items, null, 2)}

For each conversation, respond with a JSON object containing a "results" array where each element has:
- index: the conversation index (0-based)
- brain_type: one of "THINK" (ideas/creative/brainstorming), "DO" (tasks/reminders/planning), "REMEMBER" (memories/milestones/personal), or "TRACK" (things monitored over time — mood, habits, fitness, symptoms)
- title: a short, clean title (max 60 chars)
- summary: a one-sentence summary of what the conversation was about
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

    return conversations.map((c, i) => {
      const org = organized.find((o: any) => o.index === i) || {};
      return {
        title: org.title || c.title || "Imported conversation",
        brain_type: org.brain_type || "THINK",
        category: org.category || "",
        tags: org.tags || [],
        summary: org.summary || "",
      };
    });
  } catch (e) {
    console.error("Batch organize failed", e);
    // Fallback: create records without AI organization.
    return conversations.map((c) => ({
      title: c.title || "Imported conversation",
      brain_type: "THINK",
      category: "",
      tags: [],
      summary: "",
    }));
  }
}