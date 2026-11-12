# Architecture

How ATARA turns a messy input into a structured, findable thought — and how the pieces around that (plans, imports, other platforms) stay honest.

---

## 1. Capture: one pipeline, many doors

Every capture, whatever the source, converges on one code path: `base44/shared/capturePipeline.ts`. Sources are enumerated in a single `CAPTURE_SOURCES` list — web text, voice, photo, file, share sheet, Chrome extension, Siri shortcuts, Android widgets, imports from email, Notion and Plaud.

Because the pipeline is shared, adding a door is a small change, not a new feature:

| Source | What it sends |
|---|---|
| Web / native app | text, photo URL, or uploaded file |
| Chrome extension | page title, URL, highlighted text, note |
| Imports (email, Notion) | content plus a source id for dedupe |

### The four steps

1. **Dedupe.** If the caller supplied an external source id, look it up first. A hit returns the existing record with `deduped: true` — the same email or page can never be saved twice.
2. **Interpret.** One structured AI call returns a JSON object: `brain_type`, `title`, `content`, `summary`, `tags`, `actions`, `category`, plus `is_calendar_event`, `is_task`, `needs_clarification` and a proposed `scheduled_event`. The prompt carries the user's own category list so the model files into *their* folders, not invented ones.
3. **Persist.** Write the thought with its provenance (`capture_source`, `source_context`, `original_content`, `last_saved_at`).
4. **Fan out.** Create a calendar event when the capture has a date, a reminder when it's a task the user wants nudged, an attachment record when a file came along.

### Failure is a state, not an exception

If the interpretation call throws, the raw input is still written with `processing_status: "failed"` and a `failure_reason`. The user's words are never the thing that gets lost — only the enrichment. Calendar, reminder and attachment writes are individually non-fatal for the same reason: a missing side effect is recoverable, a lost capture is not.

The interactive capture screen keeps its own copy of the prompt on the client, because review and clarification need the intermediate result *before* anything is saved. The server path is for unattended sources that have no UI to review in.

---

## 2. Metering: enforcement where it can't be bypassed

AI features cost real money per call, so each plan carries limits per feature (`ask_atara`, `voice_seconds`, `photo_doc`, `weekly_review`, `smart_search`). Two details make this trustworthy.

**Reserve before spending.** `reserveUsage` runs *before* the AI call, not after. The claim is a single conditional update:

```js
updateMany(
  { id, [usageField]: { $lte: limit - amount } },
  { $inc: { [usageField]: amount } }
)
```

The limit test and the increment are one document update, so ten concurrent requests can't all read the same stale count and pass. If the claim reports zero updated documents, the request is refused and no model is called.

**Billing periods roll over once.** Counters reset with a conditional update on the stale `period_start`, so only one of several simultaneous requests performs the reset and the rest observe the fresh values.

The client hook exists only to show an upgrade prompt before the user types; every metered function re-checks on the server. A tampered client buys nothing.

---

## 3. Paid access: from payment event to entitlement

Plan state lives in an `Entitlement` record that only the server writes. Nothing in the interface can set a plan.

1. The app asks the server for a checkout for a product id. Prices come from server-owned configuration — the client sends an identifier, never an amount.
2. The payment provider sends a signed webhook on approval. The handler verifies the signature, then verifies the order status, payment status, total and currency against the stored expectation.
3. Only then is the entitlement updated, and the subscription id stored so later cancellation and expiry events can find the same record.

A success redirect proves nothing: a user can reach a thank-you page without paying. Access is granted by the verified event, and the entitlement is what every gated function reads.

---

## 4. Chrome extension: pairing without a key

An extension can't reuse a website session, and asking users to generate and paste an API token is where most side-project extensions lose people.

Instead: the extension generates a random challenge and opens the app's connect page. That page is already signed in, so it records the user's own session against the challenge for **two minutes**. The extension then claims it — once — and stores it locally. Claiming deletes the record.

Properties that matter:

- No shared secret ships in the extension, so nothing can be extracted from it and used against another account.
- The handover is single-use and expires; an unclaimed link is worthless after two minutes.
- The token the extension receives belongs to that user, so captures go through the same authenticated endpoint and the same ownership rules as the app.
- If the session ends, the extension shows "Connect" again — one click, still nothing to type.

---

## 5. Determinism where it counts

- **Provenance** is stored per record, so "where did this come from" is answerable after the fact — useful for debugging imports and for routing.
- **Original input is preserved.** `original_content` keeps the raw words; `content` holds the interpretation. The AI can be re-run over history without losing what the user actually wrote.
- **Access rules live with the data.** Ownership is enforced at the schema level, in addition to any checks inside a function.

## 6. Scheduled work

Three workflows run without a user present: a reminder check that emails due nudges, a daily digest, and a cleanup pass for old attachments. Each is a small function on a schedule rather than a long-running process — nothing to keep alive, nothing to restart.

## Known limitations

- The interactive capture prompt and the server pipeline prompt are two copies of the same instructions; they can drift and should be consolidated into one shared builder.
- Interpretation quality depends on one model call with no retry ladder; a second pass for low-confidence classifications would help.
- Trackers store entries as structured field maps, which keeps custom trackers flexible but makes cross-tracker analytics a client-side exercise for now.
