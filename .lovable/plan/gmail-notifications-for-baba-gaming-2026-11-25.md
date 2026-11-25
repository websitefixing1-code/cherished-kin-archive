# Gmail notifications for Baba Gaming

## Goal and boundaries

Add real, automatic admin and customer emails using the store’s Gmail account, with saved preferences, reminders, logs and controlled retries. Keep the existing external backend, navigation and payment behaviour intact; do not enable Lovable Cloud.

Wallet Pay, Direct Pay, payment verification/callbacks, Mobile Legends delivery and its Manual/Automatic switch are outside this change. Email failures must never prevent checkout or change an order/payment status.

## Confirmed findings

- An accessible Gmail connection, **Fixing’s Gmail**, is available but is not linked to this project. Its sending permission still needs checking.
- Account Settings already saves general notification choices in `profiles.notification_prefs`, including email and promotional switches.
- The repository’s database backup defines order, payment, payment-event and profile records, including customer contact fields. This is a backup, not confirmation of today’s live schema; implementation starts by verifying the live structures and permissions.
- The admin dashboard already supports its Orders section, and the shared URL helper generates links under `https://babagamingstore.com`.

## Important Gmail connection limitation

Lovable’s shared Gmail connector supports sending from the connected store account, without SMTP configuration. Connecting, reconnecting and disconnecting that account are managed through **Lovable’s secure connector controls**, not from the published website; official documentation provides no runtime lifecycle API for this connector.

The website’s admin page will provide genuine connection checks, sender information, a sending on/off switch and test emails. It will clearly direct account changes to Lovable rather than show non-working Connect/Reconnect/Disconnect buttons. This plan uses one store Gmail account, not a different Gmail connection for every customer or administrator.

## Implementation

### 1. Verify and connect safely

- Verify the live schema, administrator-role checks, existing notification sources and scheduled-job support before applying additive migrations.
- Open Lovable’s Gmail connection card so the owner can select the sender account. Verify the linked credential path, sender address and granted Gmail sending scope; request only a missing permission when needed.
- Keep all credentials server-side. Do not copy Gmail credentials into the external database or expose them through the admin page.

### 2. Add an isolated email system

Add separate configuration, recipient subscriptions, customer email preferences, durable email events/outbox, and attempt-log records in the existing external database.

- Restrict admin settings and logs to verified administrators. Customers can read/change only their own email preferences; provide no admin override of customer consent.
- Seed sending **OFF**, with no recipients, until configuration and the first test succeed. Do not send historical order emails when enabling the system.
- Add only the grants and row-level policies needed for each new table. Do not alter existing payment permissions or processing functions.
- Keep migrations, worker source, required secret names, schedule definitions and recovery documentation in the repository; never store secret values in source control.

### 3. Admin Email Settings

Add an Email Settings section within the existing admin dashboard:

- Connection health, sender address, last successful send and sending on/off control.
- Add/edit/remove multiple validated recipient addresses, with individual subscriptions for new orders, pending reminders, payment failures, email failures and critical technical/system alerts.
- Configure pending age and reminder intervals, with a cooldown and per-order/recipient reminder history.
- Send a test email to a configured recipient, with a real result.
- Filter/search logs by recipient, type, related order, time and status. Show subject, attempt history and administrator-only error details. Provide safe retry for definitively failed messages and explicit review for uncertain outcomes.

### 4. Customer Email Preferences

Add a dedicated section in User Settings with separate controls for:

- Order confirmations.
- Order status changes.
- Payment confirmations and receipts.
- Digital delivery updates.
- Optional account-related notices.
- Promotional messages and informational announcements, separately controlled.

Explain each category before opt-in and persist choices to the customer’s own records. Missing consent means **do not send**; promotional emails remain OFF until explicit consent. Preserve existing email opt-outs, keep browser-push settings separate, and recheck consent immediately before dispatch and retry.

Existing password-reset, verification and other required authentication emails remain unchanged and clearly distinguished from optional notices. Customers receive emails only at their verified account address, not an arbitrary browser-supplied address.

### 5. Automatic notifications without payment changes

- Capture new orders and order status changes through new, lightweight email-only event capture; never send Gmail requests inside an order transaction. Isolate capture failures so they cannot reject checkout, and add reconciliation for missed new-order events.
- Collect payment failures/confirmations and system problems from verified, persisted records using a separate scheduled reader. Do not change payment APIs, callbacks, verification, wallet deductions or fulfilment.
- Use persisted scheduling/cursors and event identifiers so work continues when no admin browser is open and across restarts.
- Build admin new-order emails with order ID/number, customer name, available email/phone, products, total, date and status. Show unavailable contact data honestly.
- Generate production links with the existing URL helper. Add a small Orders-view deep-link reader so the email opens the correct order, without changing completion or cancellation behaviour.
- Remind only for orders that are still pending and require action; stop reminders once the status changes.
- Keep admin operational alerts independent of customer consent. Group repeated failures and prevent email-failure alerts from recursively generating more emails.

### 6. Reliable Gmail sending

- Use an authenticated TanStack server boundary for admin actions and a dedicated authenticated scheduled endpoint for queue dispatch. Scheduled calls must verify their credential before reading private data or sending anything.
- Send through the linked Gmail connector using its verified credential names and routing. Use UTF-8-safe subjects, escaped HTML, a plain-text alternative and production links.
- Atomically claim bounded batches with leases; use unique event/category/recipient keys to prevent duplicate queueing and overlapping workers.
- Retry explicit transient failures with backoff and honour provider retry instructions. Pause/report permission or credential failures rather than endlessly retrying.
- If a send times out after it may have reached Gmail, record an **uncertain** result for review instead of blindly resending. A fixed Message-ID is not an exactly-once guarantee.
- Log Gmail acceptance as **Sent**, not **Delivered**: inbox delivery cannot be claimed from a successful send response alone.

## Technical approach

- Keep the existing external backend and its authentication owner; validate sessions and database-backed roles server-side. Do not introduce generated Cloud integrations or hardcoded administrator exceptions.
- Place email validation, consent decisions, reminder eligibility and retry decisions in isolated, testable helpers; keep server-only send logic behind TanStack server functions/routes.
- Store the durable queue and schedules in the external database. Call the new dispatch endpoint through an authenticated scheduled request, using the shared canonical site URL helper. Verify production reachability before activating the schedule; publishing is required for new website endpoints.
- Preserve the established TanStack route/view architecture. Limit edits to admin navigation, account email controls and order deep-link presentation; keep the new email logic in its own module.
- Record the architecture in `AGENTS.md` and keep a focused task list during implementation.

## Verification and rollout

1. Test every consent category independently, existing opt-outs, promotions without consent, cross-user/admin access denial, concurrent claims, duplicate events, reminder cooldowns, status changes, retries and uncertain sends.
2. Run the existing payment and Mobile Legends regression tests to confirm those flows are untouched.
3. With authorized test accounts, verify customer preference persistence and admin recipient/settings/log/retry flows on desktop and mobile.
4. Send an explicitly requested test email to a configured admin recipient; confirm Gmail acceptance and ask the recipient to confirm inbox receipt.
5. Exercise new-order, status, payment-receipt/failure, pending-reminder and technical-alert notifications using isolated test records, not a real charge or top-up. Verify log entries and suppressed opted-out messages through the UI.
6. Publish, verify the authenticated production dispatch endpoint, then enable scheduling and sending only after the test passes.

**Activation dependencies:** owner approval of the Gmail connection/scope, at least one recipient, authorized customer/admin test sessions, and publication of the new website endpoints. Report any unverified flow explicitly rather than claiming full delivery or payment testing.