# ATARA — App Review notes (subscription model)

Paste into **App Store Connect → App Review Information → Notes**, and use the question below
when contacting App Review for clarification.

---

## About ATARA

ATARA is a multi-platform productivity service: a web app at https://ataraapp.com, plus
companion iOS and Android apps. Users capture thoughts (text, voice, photo, file) and the
service organizes them with AI.

## How subscriptions work

- ATARA has two paid plans, **ATARA Plus** and **ATARA Premium**, sold **exclusively on our
  website**. The iOS app contains **no in-app purchase** and no purchase flow of any kind.
- Every user creates an account on the web. A user who subscribes on the website signs into the
  iOS app with the same account, and the app reads their plan from our server to unlock the
  corresponding features.
- The iOS app is a companion client of an account-based, multi-platform service; the account and
  subscription are created and managed on the web.
- We rely on **Guideline 3.1.3(b) (Multiplatform Services)** for this model.

## Demo access for review

Provide a demo account with **ATARA Plus active** so the reviewer can see the paid features
unlocked. (Email / password.)

## The specific question we would like Apple to clarify

Guideline 3.1.3(b) lets a multi-platform app give users access to subscriptions they acquired on
the web, *"provided those items are also available as in-app purchases within the app."* Because
ATARA sells and manages its subscription entirely on the web — the app is a companion client with
no purchase path and no in-app steering — we ask Apple to confirm:

> **Is it acceptable for a multi-platform productivity app to offer its subscription only on its
> website, and have the iOS app recognize that web subscription to unlock features, without also
> offering the subscription via in-app purchase?**

- If in-app purchase is required, we will add it.
- If it is not, please confirm that the website-only model is acceptable.

**Separately:** for **U.S. storefront** users, we understand the May 2025 update to Guideline
3.1.1(a) permits a button or link to our own web checkout with no entitlement required, opening in
the user's browser. Please confirm that this is acceptable alongside 3.1.3(b). Non-U.S. users see
no purchase link.