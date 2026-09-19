// Redeem a promo code for the signed-in user.
// Two kinds:
//  - free_forever: grants the plan directly on the Entitlement (no Wix subscription, so no
//    subscription_id — the cancel/expire webhooks never touch it, making it truly permanent).
//  - discounted_checkout: validates the code, then starts a Wix checkout for a launch product
//    whose terms live HERE (not in the public PRODUCTS catalog create-checkout reads), so the
//    discounted product can only be reached after code validation — that enforces the code's
//    redemption window, not the Wix product.
//
// The function runs as service role for PromoCode reads/updates and Entitlement writes.
// PromoCode RLS is admin-only, so users can't enumerate codes from the client.

import { createClientFromRequest } from "npm:@base44/sdk@0.8.31";

const CONSTRUCT_URL = "https://www.wixapis.com/payments/platform/v1/checkout-sessions/construct";

// Launch intro: 2-month free trial on the normal $7.99/mo Plus plan.
// Wix requires a payment method to start the trial, then auto-charges $7.99/mo from month 3.
// autoRenewal defaults to true (both autoRenewal and billingCycles omitted) → infinite, evergreen.
const LAUNCH_PRODUCTS: Record<string, any> = {
  plus_launch_2free: {
    name: "ATARA Plus — Launch 2-Month Free Trial",
    price: "7.99",
    currency: "USD",
    subscription: {
      frequency: "MONTH",
      freeTrialPeriod: { frequency: "MONTH", interval: 2 },
      title: "ATARA Plus — 2 Months Free",
      description:
        "2 months of ATARA Plus free, then $7.99/month. Cancel anytime.",
    },
  },
};

function resolveAppUrl(req: Request): string {
  return (
    req.headers.get("x-base44-app-url") ||
    Deno.env.get("WIX_CHECKOUT_APP_URL") ||
    ""
  );
}

Deno.serve(async (req: Request) => {
  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
    }

    const base44 = createClientFromRequest(req);

    // Require a signed-in user — the grant/checkout is tied to their account.
    let user;
    try {
      user = await base44.auth.me();
    } catch (_) {
      user = null;
    }
    if (!user) {
      return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const code = String(body.code ?? "").trim().toLowerCase();
    if (!code) {
      return new Response(JSON.stringify({ error: "Enter a code" }), { status: 400 });
    }

    const db = base44.asServiceRole;
    const matches = await db.entities.PromoCode.filter({ code });
    const promo = matches?.[0];
    if (!promo || !promo.active) {
      return new Response(JSON.stringify({ error: "That code isn't valid" }), { status: 404 });
    }

    // Redemption window.
    const now = new Date();
    if (promo.valid_from && new Date(promo.valid_from) > now) {
      return new Response(JSON.stringify({ error: "This code isn't available yet" }), { status: 400 });
    }
    if (promo.valid_until && new Date(promo.valid_until) < now) {
      return new Response(JSON.stringify({ error: "This code has expired" }), { status: 400 });
    }
    if (promo.max_uses > 0 && (promo.uses || 0) >= promo.max_uses) {
      return new Response(JSON.stringify({ error: "This code has been fully redeemed" }), { status: 400 });
    }

    if (promo.kind === "free_forever") {
      const plan = promo.plan; // "plus" | "premium"
      const existing = await db.entities.Entitlement.filter({ user_id: user.id });
      const ent = existing?.[0];
      if (ent) {
        await db.entities.Entitlement.update(ent.id, {
          plan,
          subscription_status: "active",
          period_start: ent.period_start ?? now.toISOString(),
        });
      } else {
        await db.entities.Entitlement.create({
          user_id: user.id,
          plan,
          subscription_status: "active",
          period_start: now.toISOString(),
          usage_ask_atara: 0,
          usage_voice_seconds: 0,
          usage_photo_doc: 0,
          usage_weekly_review: 0,
          usage_smart_search: 0,
        });
      }
      await db.entities.PromoCode.update(promo.id, { uses: (promo.uses || 0) + 1 });
      console.log("redeem-promo-code: granted free_forever", { code, plan, userId: user.id });
      return new Response(JSON.stringify({ granted: true, plan }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (promo.kind === "discounted_checkout") {
      const product = LAUNCH_PRODUCTS[promo.product_id];
      if (!product) {
        console.error("redeem-promo-code: no launch product for code", { code, productId: promo.product_id });
        return new Response(JSON.stringify({ error: "This code isn't configured" }), { status: 400 });
      }

      const WIX_API_KEY = Deno.env.get("WIX_CHECKOUT_API_KEY");
      const WIX_SITE_ID = Deno.env.get("WIX_CHECKOUT_SITE_ID");
      if (!WIX_API_KEY || !WIX_SITE_ID) {
        console.error("redeem-promo-code: Wix payment config not set");
        return new Response(JSON.stringify({ error: "Payments not configured" }), { status: 500 });
      }
      const appUrl = resolveAppUrl(req);
      if (!appUrl) {
        console.error("redeem-promo-code: no app URL");
        return new Response(JSON.stringify({ error: "Payments not configured" }), { status: 500 });
      }

      const total = parseFloat(product.price);
      if (!(total >= 0.5)) {
        return new Response(JSON.stringify({ error: "Amount must be at least 0.50" }), { status: 400 });
      }

      const constructBody = {
        cart: {
          items: [{
            name: product.name,
            quantity: 1,
            price: product.price,
            subscriptionInfo: {
              subscriptionSettings: {
                frequency: product.subscription.frequency,
                ...(product.subscription.interval ? { interval: product.subscription.interval } : {}),
                ...(product.subscription.billingCycles ? { billingCycles: product.subscription.billingCycles } : {}),
                ...(product.subscription.freeTrialPeriod ? { freeTrialPeriod: product.subscription.freeTrialPeriod } : {}),
              },
              title: product.subscription.title,
              description: product.subscription.description,
            },
          }],
          ...(user?.email ? { customerInfo: { email: user.email } } : {}),
        },
        callbackUrls: {
          thankYouPageUrl: `${appUrl}/ThankYou`,
          postFlowUrl: `${appUrl}/home`,
        },
      };

      const wixRes = await fetch(CONSTRUCT_URL, {
        method: "POST",
        headers: {
          "Authorization": WIX_API_KEY,
          "wix-site-id": WIX_SITE_ID,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(constructBody),
      });

      if (!wixRes.ok) {
        const errText = await wixRes.text();
        console.error("redeem-promo-code: Wix construct failed", { status: wixRes.status, errText });
        return new Response(JSON.stringify({ error: "Could not start checkout" }), { status: 502 });
      }

      const { checkoutSession } = await wixRes.json();
      const checkoutSessionId: string = checkoutSession?.id;
      const redirectUrl: string = checkoutSession?.redirectUrl;
      if (!checkoutSessionId || !redirectUrl) {
        console.error("redeem-promo-code: missing checkout session", checkoutSession);
        return new Response(JSON.stringify({ error: "Could not start checkout" }), { status: 502 });
      }

      // Persist the pending purchase so the webhook can fulfill it (join key: checkoutSessionId).
      await db.entities.Base44Purchase.create({
        checkoutSessionId,
        status: "pending",
        appUserId: user.id,
        buyerEmail: user.email ?? null,
        productId: promo.product_id,
        productName: product.name,
        quantity: 1,
        amount: total.toFixed(2),
        currency: product.currency,
      });

      await db.entities.PromoCode.update(promo.id, { uses: (promo.uses || 0) + 1 });

      console.log("redeem-promo-code: started discounted checkout", { code, userId: user.id, checkoutSessionId });
      return new Response(JSON.stringify({ redirectUrl }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "This code isn't configured" }), { status: 400 });
  } catch (err) {
    console.error("redeem-promo-code: unhandled error", err);
    return new Response(JSON.stringify({ error: "Internal error" }), { status: 500 });
  }
});