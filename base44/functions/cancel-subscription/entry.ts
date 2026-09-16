// Cancel the signed-in user's ATARA subscription via Wix Payments API.
// Uses soft cancellation by default (immediate: false) — turns off auto-renewal so the
// user keeps access until the end of their current billing cycle, then the subscription
// ends naturally and the SUBSCRIPTION_ENDED webhook downgrades their Entitlement to free.
// This matches the "Cancel anytime" messaging on the Pricing page.

import { createClientFromRequest } from "npm:@base44/sdk@0.8.31";

const CANCEL_URL = (id: string) =>
  `https://www.wixapis.com/payments/base44/v1/subscriptions/${id}/cancel`;

Deno.serve(async (req: Request) => {
  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
    }

    const WIX_API_KEY = Deno.env.get("WIX_CHECKOUT_API_KEY");
    const WIX_SITE_ID = Deno.env.get("WIX_CHECKOUT_SITE_ID");
    if (!WIX_API_KEY || !WIX_SITE_ID) {
      console.error("cancel-subscription: Wix payment config not set");
      return new Response(JSON.stringify({ error: "Payments not configured" }), { status: 500 });
    }

    const base44 = createClientFromRequest(req);

    // Require a signed-in user — only the subscription owner may cancel it.
    let appUser;
    try {
      appUser = await base44.auth.me();
    } catch (_) {
      appUser = null;
    }
    if (!appUser) {
      return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401 });
    }

    // Resolve the user's subscription id from their Entitlement (RLS: user reads own).
    const db = base44.asServiceRole;
    const entMatches = await db.entities.Entitlement.filter({ user_id: appUser.id });
    const entitlement = entMatches?.[0];
    const subscriptionId = entitlement?.subscription_id;

    if (!subscriptionId) {
      return new Response(JSON.stringify({ error: "No active subscription found" }), { status: 404 });
    }

    const body = await req.json().catch(() => ({}));
    const immediate = body.immediate === true;
    const reason = body.reason ? String(body.reason).slice(0, 500) : undefined;

    const wixRes = await fetch(CANCEL_URL(subscriptionId), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": WIX_API_KEY,
        "wix-site-id": WIX_SITE_ID,
      },
      body: JSON.stringify({
        subscription_id: subscriptionId,
        reason,
        immediate,
      }),
    });

    if (!wixRes.ok) {
      const errText = await wixRes.text();
      console.error("cancel-subscription: Wix cancel failed", { status: wixRes.status, errText });
      return new Response(JSON.stringify({ error: "Could not cancel subscription" }), { status: 502 });
    }

    const data = await wixRes.json();
    const status = data?.subscription?.status || "UNKNOWN";

    // Mark the entitlement's subscription_status as "canceled" locally so the UI can
    // reflect it immediately. The plan stays as-is (plus/premium) — the user keeps
    // access until the cycle ends, then the SUBSCRIPTION_ENDED webhook downgrades to free.
    // For immediate cancel, the webhook fires CANCELED and revokes right away.
    if (entitlement) {
      await db.entities.Entitlement.update(entitlement.id, {
        subscription_status: "canceled",
      });
    }

    return new Response(JSON.stringify({ status, immediate }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("cancel-subscription: unhandled error", err);
    return new Response(JSON.stringify({ error: "Internal error" }), { status: 500 });
  }
});