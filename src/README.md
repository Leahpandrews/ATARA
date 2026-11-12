# ATARA

**A second brain that organizes itself.** Capture a thought in any form — typed, spoken, photographed, attached — and ATARA files it with AI: titled, categorized, tagged, connected to your calendar, and searchable in plain language.

**Live app:** [ataraapp.com](https://ataraapp.com) · Web, iOS, Android · Free / Plus / Premium

<!-- Add screenshots when ready: 2-4 images side by side beats a long description.
![Capture](docs/images/capture.png)
![Thought detail](docs/images/thought-detail.png)
![Weekly review](docs/images/weekly-review.png)
-->

---

## The idea

Note apps fail the same way: they accept input faster than they help you find it. A second brain that demands you tag, folder and title every thought is just another inbox.

ATARA takes the organizing away from you. You dump the thought; the app decides what it is, where it belongs, and what you should do about it next.

Everything lands in one of **four brains**:

| Brain | Holds | Example |
|---|---|---|
| **Think** | ideas, creative sparks, half-formed thoughts | "an app that reads your handwriting" |
| **Do** | tasks and things with a deadline | "book the flight for august 6" |
| **Remember** | memories and milestones | "kid said their first word today" |
| **Track** | things you monitor over time | mood, habits, workouts, symptoms, reading |

## What's built

- **Four capture methods** — text, voice, photo, file — plus share-sheet and a Chrome extension for the page you're reading.
- **Interpretation, not just storage** — every capture is classified, titled, summarized, tagged and given suggested next actions. Dates become calendar events; tasks can become reminders.
- **Ask ATARA** — conversational questions about a single thought, answered from its own content, with the answer saved back to it.
- **Smart search** — plain-language search across everything you've captured.
- **Weekly review** — an AI summary of what you're thinking about, avoiding, and following through on.
- **Trackers** — log mood, habits, sleep, symptoms, workouts and reading; custom trackers with your own fields.
- **Integrations** — Gmail and calendar import, Drive photo backup, AI memory import, voice replies.
- **Real accounts and plans** — email/password and Google sign-in, MFA, per-tier usage metering, and subscriptions.

## Architecture

```
Browser · iOS · Android · Chrome extension
                  │
                  ▼
        capture entry points            captureThought · extension-pair
                  │
                  ▼
        ┌─────────────────────┐
        │  capture pipeline   │   base44/shared/capturePipeline.ts
        │  dedupe → interpret │
        │  → persist + fan out│
        └─────────────────────┘
             │        │        │
             ▼        ▼        ▼
        thought   calendar   reminder
        record     event      record
             │
             ▼
    ask · search · review · trackers · digest
             │
             ▼
      plan + usage enforcement  (server-side)
```

**Frontend** — React, Vite, Tailwind, shadcn/ui, React Router, TanStack Query, Framer Motion. Mobile-first; the same code ships as the native iOS and Android apps.

**Backend** — entity schemas with row-level security, backend functions for anything touching a third-party API or an AI model, scheduled workflows for reminders and digests, and email templates for the transactional mail.

**Data** — thoughts, attachments, reminders, calendar events, trackers, books, entitlements. Every user-owned table is scoped by creator, so one account can never read another's records.

**AI** — one call interprets a capture against a JSON schema; separate functions handle question answering, search synthesis, and the weekly and daily reviews.

## Engineering notes

**The pipeline never loses input.** If the interpretation call fails, the raw capture is still persisted with a `failed` status and the reason, so the user can retry instead of re-typing. Calendar and reminder fan-out are non-fatal — a failed side effect never costs you the thought.

**Imports are idempotent.** External sources (email, Notion, extension) pass a source id; the pipeline checks for it first and returns the existing record, so the same message can't be saved twice.

**Metering is atomic, not eventual.** Checking a usage limit and incrementing the counter is one conditional document update — `{ usage: { $lte: limit - amount } }` with `$inc` — so concurrent requests can't all slip past a stale read. Enforcement lives on the server; the client hook is only for showing the upgrade prompt early.

**Paid access is derived from payment events, never from the client.** A signed webhook verifies the order, the amount and the currency against server-side prices before an entitlement is granted. Plans are never read from fields a user could edit.

**Provenance is a first-class field.** Every capture records where it came from (web, voice, share sheet, extension, Siri, import…) plus device context, which makes routing future integrations a data change rather than a schema migration.

## Repo map

```
src/
  pages/            screens — home, capture, detail, calendar, trackers, settings
  components/       dashboard, capture, thoughts, trackers, settings, ui
  hooks/            entitlements, voice capture, thought intelligence
base44/
  entities/         data schemas + access rules
  functions/        API endpoints — capture, ask, search, review, payments, pairing
  shared/           capture pipeline + entitlement logic reused across functions
  workflows/        scheduled reminder checks, digests, cleanup
  emails/           transactional templates
public/
  atara-extension/  Chrome extension (MV3) — save the page you're reading
docs/               architecture and store-submission notes
```

## Run it locally

```bash
npm install
base44 dev          # local backend + frontend
```

Frontend only, against the hosted backend: add `VITE_BASE44_APP_ID` and `VITE_BASE44_APP_BASE_URL` to `.env.local`, then `npm run dev`.

## How this was built

Designed and built by me as a product, with Base44 as the platform for auth, data, AI calls, payments and hosting. The product decisions — four brains instead of folders, capture without ceremony, a plan structure that charges for AI rather than storage — and the interaction design are mine. The note is a statement of stack, not a disclaimer: the interesting work here is the pipeline, the metering and the store-compliance model, all documented in [`docs/`](docs/).

## License

No license has been added yet — all rights reserved until one is.
