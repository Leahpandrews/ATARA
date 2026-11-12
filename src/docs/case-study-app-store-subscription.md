# Case study: shipping a subscription inside store rules

*What it actually takes to sell a subscription for a multi-platform productivity app without breaking Apple's or Google's rules — and without lying to the user.*

---

## The problem

ATARA exists on three surfaces: a web app, and companion iOS and Android apps. Subscriptions (Plus, Premium) are sold on the web.

App stores treat digital subscriptions sold inside an app as in-app purchases, subject to their commission. A multiplatform app may give users access to a subscription bought on its website — Apple's Guideline 3.1.3(b) permits it — but the same guideline says those items must *also* be available as in-app purchase, and the app must not steer users to an outside purchase.

That leaves a narrow, awkward corridor:

- Charge in-app and lose the web conversion path (and pay commission on every user).
- Charge on the web and risk rejection for steering users to an external purchase.
- Do nothing, and the paid tier doesn't exist on mobile at all.

## The decision

**The native apps contain no purchase flow and no path to one.** No price page, no "upgrade" button, no link out, no mention of where to subscribe. The native app is a client of an account-based service, and it reads the plan from the server to unlock features.

Concretely, that meant:

1. **Detect the native environment at runtime**, not by build — the same codebase produces the web app, the iOS app and the Android app, so the difference is a runtime check rather than a separate build.
2. **Gate the paywall, not the features.** Paid features still appear on mobile — a Plus-only feature shows a neutral notice, because hiding your own product features makes the app look broken. What disappears entirely is any *purchase* surface.
3. **Strip every outbound path**, including footer links, help articles and empty-state upsells that would otherwise route a user to the pricing page. A single overlooked link is the rejection.
4. **Keep the flag dormant.** For the U.S. storefront, the 2025 update to 3.1.1(a) permits a link to your own web checkout. That path exists in the code behind a feature flag, off by default, so enabling it for one storefront is a configuration change rather than a refactor.

## What that looked like in the app

- A single `isNativeApp` check (display mode plus launch parameters) decides every purchase-related branch, so the rule is applied in one place rather than scattered through components.
- The paywall component itself refuses to render inside the native shell, and its web-only branch is the only thing that can reach checkout.
- Server-side entitlements are the source of truth for what a user can do. The mobile app has no way to grant plan access, which is also what makes the store model defensible: the app is genuinely a client.
- Usage metering (AI calls, voice minutes, photo analyses) is enforced on the server, so a plan change applies to every surface at once, and a tampered client can't exceed its limits.

## The open question, stated honestly

This model rests on an interpretation of 3.1.3(b): whether a multi-platform app may sell *only* on the web, with no in-app purchase at all, and still unlock those features natively. That is exactly the question submitted to App Review, with a demo account on a paid plan so the reviewer can see the unlocked state.

Two things remain unresolved and are worth stating rather than smoothing over:

- The submission is pending a clarified answer from App Review. If in-app purchase is required, the plan is to add it — the architecture already separates "what plan is this user on" from "how did they get it," so an IAP source becomes another writer of the same entitlement record.
- Binary validation (`ITMS-90085`) failed on the first upload attempt, and archive validation wants a macOS toolchain. That's a build-infrastructure problem, not a code problem, but it's the kind of thing that sits between a finished app and a shipped one.

## What transfers

Three lessons that generalise beyond this app:

- **Read the guideline as a map of decision points, not a rule to satisfy.** The useful question wasn't "is this allowed" but "where, exactly, is the line between describing a feature and steering a user to a purchase" — and then putting every one of those points behind one switch.
- **Put compliance in the architecture, not in a checklist.** One runtime environment check, one server-side entitlement record, one paywall component. Scattered `if (isNative)` branches become bugs the day someone adds a footer link.
- **Say the awkward part out loud.** The unconfirmed reading of the guideline is in the submission notes as a direct question with a fallback commitment. Reviewers respond better to a precise question than to a confident claim that turns out to be wrong.
