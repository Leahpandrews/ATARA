// Capture AI organization — server-side gated call to InvokeLLM for the
// interactive capture flow. Checks photo_doc entitlement when a photo or file
// is attached (text-only captures are free), then returns the organized result
// for the client's review/clarify steps. Usage is recorded server-side.

import { createClientFromRequest } from "npm:@base44/sdk@0.8.49";
import { checkEntitlement, recordUsage } from "../../shared/entitlementCheck.ts";
import { buildCapturePrompt } from "../../shared/capturePipeline.ts";

export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const {
      text = "",
      photoUrl = "",
      fileUrl = "",
      categories = [],
      tagCount = 3,
      defaultBrain = "auto",
      defaultCategory = "",
    } = body;

    if (!text && !photoUrl && !fileUrl) {
      return Response.json({ error: "Nothing to organize" }, { status: 400 });
    }

    const hasMedia = !!(photoUrl || fileUrl);
    const db = base44.asServiceRole;

    // Photo/file analysis is metered under photo_doc; text-only is free
    let check: any = null;
    if (hasMedia) {
      check = await checkEntitlement(db, user.id, "photo_doc");
      if (!check.allowed) {
        return Response.json({ error: "limit_reached", reason: check.reason }, { status: 403 });
      }
    }

    const { prompt, response_json_schema } = buildCapturePrompt({
      text: String(text).slice(0, 10000),
      photoUrl: String(photoUrl).slice(0, 500),
      fileUrl: String(fileUrl).slice(0, 500),
      categories: Array.isArray(categories) ? categories.map((c: any) => String(c).slice(0, 100)).slice(0, 50) : [],
      tagCount: Number(tagCount) || 3,
      defaultBrain: String(defaultBrain || "auto").slice(0, 20),
      defaultCategory: String(defaultCategory || "").slice(0, 100),
    });

    const llmRes = await db.integrations.Core.InvokeLLM({
      prompt,
      file_urls: photoUrl || fileUrl ? [photoUrl, fileUrl].filter(Boolean) : undefined,
      response_json_schema,
    });

    const organized = typeof llmRes === "string" ? JSON.parse(llmRes) : llmRes;

    if (hasMedia && check) {
      await recordUsage(db, check.entitlement, "photo_doc", 1);
    }

    return Response.json({ organized });
  } catch (error) {
    console.error("organize-thought error", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}