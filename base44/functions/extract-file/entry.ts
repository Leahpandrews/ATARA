// Document extraction — server-side gated call to ExtractDataFromUploadedFile.
// Checks the user's photo_doc entitlement before extracting text from an
// uploaded document, then records usage. The extraction schema is hardcoded
// server-side (text extraction only) — the client cannot inject arbitrary schemas.

import { createClientFromRequest } from "npm:@base44/sdk@0.8.49";
import { reserveUsage } from "../../shared/entitlementCheck.ts";

export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { fileUrl } = body;
    if (typeof fileUrl !== "string" || !fileUrl.startsWith("http")) {
      return Response.json({ error: "Invalid file URL" }, { status: 400 });
    }

    const db = base44.asServiceRole;
    const reservation = await reserveUsage(db, user.id, "photo_doc", 1);
    if (!reservation.reserved) {
      return Response.json({ error: "limit_reached", reason: reservation.reason }, { status: 403 });
    }

    const res = await db.integrations.Core.ExtractDataFromUploadedFile({
      file_url: fileUrl,
      json_schema: {
        type: "object",
        properties: { text: { type: "string" } },
        required: ["text"],
      },
    });

    if (!res || res.status !== "success") return Response.json({ text: "" });

    const out = res.output;
    let text = "";
    if (typeof out === "string") text = out;
    else if (Array.isArray(out)) text = out.map((r: any) => typeof r === "string" ? r : Object.values(r).join(" ")).join("\n");
    else if (out && typeof out === "object") text = out.text || Object.values(out).join(" ");

    return Response.json({ text });
  } catch (error) {
    console.error("extract-file error", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}