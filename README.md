# football-squares
Akron Rescue Cats Football Squares


## Zeffy payment reliability and safe rollout

**Do not deploy this change until production configuration is ready.** All board POST
actions now require a shared Redis lock; the central webhook requires a valid
Zeffy signature. Without the settings below, purchases/reservations fail closed.

Vercel environment variables (Production and any isolated test environment):
- `ZEFFY_WEBHOOK_SIGNING_SECRET`: signing secret from Zeffy Settings → Integrations → Webhook.
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`: a shared private Upstash Redis
  database (same values across all functions; use a separate database for test).
- Optional `ZEFFY_PLAYOFF_CAMPAIGN_ID`, `ZEFFY_SUPER_BOWL_50_CAMPAIGN_ID`,
  `ZEFFY_SUPER_BOWL_100_CAMPAIGN_ID`: verified Zeffy campaign IDs if titles differ.

Keep existing Google Sheets and PayPal environment variables. The Zeffy URL remains
`/api/zeffy-webhook`. Do not delete/recreate the Zeffy webhook while retries are
outstanding. Verify signature support, Redis REST connectivity, and Sheets settings
in a preview using synthetic test data before deploying. Do not enter production
customer payment details in preview.

### Operational safeguards
- All automated board writes are serialized by spreadsheet ID, including both tabs.
  Google Sheets manual edits and external scripts do not participate in the lock:
  pause competing writes when performing manual reconciliation.
- The 20-minute lock lease must exceed the configured Vercel function timeout.
  If a process crashes, wait for the lease to expire; do not remove it while a
  writer may still be active. If Redis is unavailable, fail closed.
- GET responses are read-only, with a short 15-second public cache. Expired unpaid
  holds are projected as available; reservation writes recheck current rows.
- Central webhook reads price and both board tabs in one Sheets batch request;
  combined board GETs batch concurrent reads. Transient read quota/server errors
  get bounded backoff. Writes are not blindly retried.
- The payment ID in column I is the per-square idempotency record. A duplicate
  matching every selected paid row returns success, and a partial replay can fill
  remaining safe rows. A payment ID on an unexpected square, incomplete grid,
  wrong buyer, wrong amount, or occupied square requires review. Direct purchases
  require empty available rows and an authenticated, successful payment.
- Failed authenticated events return non-2xx for Zeffy retry. The Redis key
  `arc:zeffy-review:<event-id>` retains minimal routing/error metadata for 90 days
  and is cleared after successful processing. Check Vercel logs for
  `ZEFFY PAYMENT REVIEW REQUIRED` and `ZEFFY REVIEW STORAGE FAILED`.
- Unknown football-related campaigns or missing game answers require review.
  Unrelated donations are ignored. Multi-board or ambiguous free-text selections
  are not guessed; use one board selection per payment or reconcile manually.
- Existing sold rows without payment IDs are never auto-claimed. Compare the
  original successful payment with the row, then reconcile manually if required.
  Never request a second payment to fix a failed webhook.

Run `node --test tests/*.test.mjs` (Node 24) locally. These tests mock all external
requests and do not charge cards or access live spreadsheets.
