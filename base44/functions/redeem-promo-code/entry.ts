// Redeem a promo code for the signed-in user.
// Two kinds:
//  - free_forever: grants the plan directly on the Entitlement (no Wix subscription, so no
//    subscription_id — the cancel/expire webhooks never touch it, making it truly permanent).
//  - discounted_checkout: validates the code, then starts a Wix checkout for a launch product
//    whose terms live HERE (not in the public PRODUCTS catalog create-checkout reads), so the
//    discounted product can only be reached after code validation — that enforces the code's
//    redemption window, not the Wix product.
//
// Security:
//  - The uses counter is incremented atomically via a conditional updateMany (exact value
//    match + $inc) BEFORE granting, preventing TOCTOU race conditions under concurrent requests.
//  - Per-user dedup: a user who already has a paid plan is rejected, preventing the same
//    account from redeeming multiple codes.
//  - Generic error messages for invalid/expired/exhausted codes prevent brute-forcing.
//  - Failed guesses are rate-limited per user (PromoAttempt): 10 failures in an hour locks
//    redemption for an hour, so codes can't be enumerated by brute force from one account.
//
// The function runs as service role for PromoCode reads/updates and Entitlement writes.
// PromoCode RLS is admin-only, so users can't enumerate codes from the client.

import { createClientFromRequest } from "npm:@base44/sdk@0.8.49";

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

// Generic error response — same message for invalid/expired/exhausted to prevent brute-forcing.
const GENERIC_ERROR = new Response(
  JSON.stringify({ error: "That code isn't valid" }),
  { status: 404, headers: { "Content-Type": "application/json" } }
);

// --- Brute-force protection -------------------------------------------------
// Failed guesses are counted per user in PromoAttempt, written with the service role.
// PromoAttempt is admin-only RLS, so a client can neither read nor reset its own counter.
const MAX_FAILED_ATTEMPTS = 10;
const ATTEMPT_WINDOW_MS = 60 * 60 * 1000; // guesses are counted over a rolling hour
const LOCKOUT_MS = 60 * 60 * 1000; // lockout applied once the cap is reached

const THROTTLED = new Response(
  JSON.stringify({ error: "Too many attempts. Please try again later." }),
  { status: 429, headers: { "Content-Type": "application/json" } }
);

function isLockedOut(row: any, now: Date): boolean {
  return !!(row?.blocked_until && new Date(row.blocked_until).getTime() > now.getTime());
}

// Counts one failed guess and locks the user out once the window cap is reached.
async function recordFailedAttempt(db: any, row: any, userId: string, now: Date) {
  const windowExpired =
    !row?.window_start || now.getTime() - new Date(row.window_start).getTime() > ATTEMPT_WINDOW_MS;
  const attempts = (windowExpired ? 0 : row?.attempts || 0) + 1;
  const payload = {
    attempts,
    window_start: windowExpired ? now.toISOString() : row.window_start,
    blocked_until:
      attempts >= MAX_FAILED_ATTEMPTS ? new Date(now.getTime() + LOCKOUT_MS).toISOString() : null,
  };
  if (row) await db.entities.PromoAttempt.update(row.id, payload);
  else await db.entities.PromoAttempt.create({ user_id: userId, ...payload });
}

// Records a failed guess, then returns the caller's response — a throttle-write failure
// must never mask the redemption error itself.
async function failAttempt(db: any, row: any, userId: string, now: Date, response: Response) {
  try {
    await recordFailedAttempt(db, row, userId, now);
  } catch (e) {
    console.error("redeem-promo-code: could not record failed attempt", e);
  }
  return response;
}

// Clears the counter after a valid redemption.
async function clearAttempts(db: any, row: any) {
  if (!row) return;
  try {
    await db.entities.PromoAttempt.update(row.id, { attempts: 0, blocked_until: null });
  } catch (e) {
    console.error("redeem-promo-code: could not clear attempts", e);
  }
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
    const now = new Date();

    // Brute-force protection: per-user failed-guess counter, persisted server-side.
    const attemptRows = await db.entities.PromoAttempt.filter({ user_id: user.id });
    const attempt = attemptRows?.[0] ?? null;
    if (isLockedOut(attempt, now)) {
      console.log("redeem-promo-code: throttled", {
        userId: user.id,
        blocked_until: attempt?.blocked_until,
      });
      return THROTTLED;
    }

    const matches = await db.entities.PromoCode.filter({ code });
    const promo = matches?.[0];

    // Generic error for invalid/inactive codes — don't reveal whether the code exists
    if (!promo || !promo.active) {
      return failAttempt(db, attempt, user.id, now, GENERIC_ERROR);
    }

    // Per-user dedup: reject if the user already has a paid plan (plus or premium).
    // This prevents the same account from redeeming multiple codes.
    const existingEnt = await db.entities.Entitlement.filter({ user_id: user.id });
    const ent = existingEnt?.[0];
    if (ent && (ent.plan === "plus" || ent.plan === "premium")) {
      return new Response(
        JSON.stringify({ error: "You already have a paid plan." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Redemption window — generic error (don't reveal whether the code is valid but expired)
    if (promo.valid_from && new Date(promo.valid_from) > now) {
      return failAttempt(db, attempt, user.id, now, GENERIC_ERROR);
    }
    if (promo.valid_until && new Date(promo.valid_until) < now) {
      return failAttempt(db, attempt, user.id, now, GENERIC_ERROR);
    }

    // Early rejection for clearly exhausted codes
    if (promo.max_uses > 0 && (promo.uses || 0) >= promo.max_uses) {
      return failAttempt(db, attempt, user.id, now, GENERIC_ERROR);
    }

    // Atomically claim a redemption slot — prevents TOCTOU race under concurrent requests.
    // The filter matches only if `uses` is still the value we read; if a concurrent request
    // already incremented, the filter won't match and nothing is updated.
    const currentUses = promo.uses || 0;
    const claim = await db.entities.PromoCode.updateMany(
      { id: promo.id, uses: currentUses },
      { $inc: { uses: 1 } }
    );
    if (!claim || !claim.updated || claim.updated === 0) {
      // Race lost or code exhausted — generic error
      return failAttempt(db, attempt, user.id, now, GENERIC_ERROR);
    }

    if (promo.kind === "free_forever") {
      const plan = promo.plan; // "plus" | "premium"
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
      await clearAttempts(db, attempt);
      console.log("redeem-promo-code: granted free_forever", { code, plan, userId: user.id });
      return new Response(JSON.stringify({ granted: true, plan }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (promo.kind === "discounted_checkout") {
      const product = LAUNCH_PRODUCTS[promo.product_id];
      if (!product) {
        // Release the claimed slot since the code is misconfigured
        await db.entities.PromoCode.updateMany(
          { id: promo.id, uses: currentUses + 1 },
          { $inc: { uses: -1 } }
        );
        console.error("redeem-promo-code: no launch product for code", { code, productId: promo.product_id });
        return new Response(JSON.stringify({ error: "This code isn't configured" }), { status: 400 });
      }

      const WIX_API_KEY = Deno.env.get("WIX_CHECKOUT_API_KEY");
      const WIX_SITE_ID = Deno.env.get("WIX_CHECKOUT_SITE_ID");
      if (!WIX_API_KEY || !WIX_SITE_ID) {
        await db.entities.PromoCode.updateMany(
          { id: promo.id, uses: currentUses + 1 },
          { $inc: { uses: -1 } }
        );
        console.error("redeem-promo-code: Wix payment config not set");
        return new Response(JSON.stringify({ error: "Payments not configured" }), { status: 500 });
      }
      const appUrl = resolveAppUrl(req);
      if (!appUrl) {
        await db.entities.PromoCode.updateMany(
          { id: promo.id, uses: currentUses + 1 },
          { $inc: { uses: -1 } }
        );
        console.error("redeem-promo-code: no app URL");
        return new Response(JSON.stringify({ error: "Payments not configured" }), { status: 500 });
      }

      const total = parseFloat(product.price);
      if (!(total >= 0.5)) {
        await db.entities.PromoCode.updateMany(
          { id: promo.id, uses: currentUses + 1 },
          { $inc: { uses: -1 } }
        );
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
        // Release the claimed slot since checkout failed
        await db.entities.PromoCode.updateMany(
          { id: promo.id, uses: currentUses + 1 },
          { $inc: { uses: -1 } }
        );
        const errText = await wixRes.text();
        console.error("redeem-promo-code: Wix construct failed", { status: wixRes.status, errText });
        return new Response(JSON.stringify({ error: "Could not start checkout" }), { status: 502 });
      }

      const { checkoutSession } = await wixRes.json();
      const checkoutSessionId: string = checkoutSession?.id;
      const redirectUrl: string = checkoutSession?.redirectUrl;
      if (!checkoutSessionId || !redirectUrl) {
        await db.entities.PromoCode.updateMany(
          { id: promo.id, uses: currentUses + 1 },
          { $inc: { uses: -1 } }
        );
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

      await clearAttempts(db, attempt);
      console.log("redeem-promo-code: started discounted checkout", { code, userId: user.id, checkoutSessionId });
      return new Response(JSON.stringify({ redirectUrl }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Unknown kind — release the claimed slot
    await db.entities.PromoCode.updateMany(
      { id: promo.id, uses: currentUses + 1 },
      { $inc: { uses: -1 } }
    );
    return new Response(JSON.stringify({ error: "This code isn't configured" }), { status: 400 });
  } catch (err) {
    console.error("redeem-promo-code: unhandled error", err);
    return new Response(JSON.stringify({ error: "Internal error" }), { status: 500 });
  }
});