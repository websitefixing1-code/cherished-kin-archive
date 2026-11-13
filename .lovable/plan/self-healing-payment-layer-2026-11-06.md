# Self-healing payment layer

Builds on the payment-health work already in progress (finish that first: deploy the health check service, admin Payment Tests page, health log screen).

## What it does

```text
 detect ──> diagnose ──> safe fix ──> verify ──> (still broken?) escalate to admin
```

1. **Detection (every 2 min + hourly deep check)**: QR payments stuck in "awaiting payment", wallet orders stuck pending, UG/Ez2Topup errors, success rate per method over the last hour.
2. **Diagnosis**: every error gets a reason code (timeout, low merchant balance, provider refusal, auth failure, unknown) using the existing reason rules, plus a "temporary vs permanent" flag.
3. **Safe fixes (temporary errors only)**
   - QR payment stuck/interrupted: ask Ez2Topup for the real status. Only a provider-confirmed SUCCESS marks it paid and sends the order on; confirmed failure/expiry closes it. Unclear stays pending.
   - UG order failed with a temporary error: retry with growing delays (2, 4, 8, 16 min, max 4 tries), reusing the same order claim so it can never be sent twice.
   - UG order "processing": keep checking UG until it confirms delivered or failed.
4. **Fallback**: if QR Pay fails repeatedly (e.g. 3 failures in 10 min or empty fee balance), checkout automatically hides QR Pay and shows "QR Pay is temporarily unavailable — use Wallet Pay", then re-enables it once a Rs 1 test QR succeeds. (There is only one QR provider, so the fallback is Wallet Pay, not a second gateway.)
5. **Recovery verification**: after any fix, rerun the matching health test (test QR, UG balance/status, wallet dry-run) and record pass/fail.
6. **Escalation and alerts**: a problem that keeps failing after retries, or repeats 3+ times in an hour, raises an admin alert (red banner + badge in the admin panel, listed on the health log screen with method, product, exact error, time, reason, and what was tried). Optional email/Telegram alerts if you want them later.
7. **Security monitoring**: flag and block (a) amount mismatches between what was paid and the pack price, (b) more than 5 orders per account in 10 minutes, (c) the same payment reference used twice, (d) callbacks with bad signatures. Flagged orders are held for admin review instead of delivered.

## Safety rules (tested)
- A payment is marked successful only when the provider confirms it.
- Retries reuse the same order and claim; never create a new charge or a second UG order.
- Wallet refunds only on permanent failure with nothing delivered (existing rule).
- Partial or unclear results are never retried automatically — always escalated.

## Technical details
- New `payment-healer` edge function (actions: reconcile-qr, retry-ug, verify, fallback-state), run by pg_cron every 2 min with the Vault internal key.
- Tables: `payment_incidents` (reason, attempts, next_retry_at, status open/healed/escalated), `payment_method_status` (qr enabled/disabled + reason), `security_flags`; admin-only RLS.
- Pure rules module `src/lib/selfHealingRules.ts` (backoff schedule, temporary-vs-permanent, fallback trigger, escalation, suspicious-activity checks) with tests; byte-identical copy in the edge function.
- Checkout reads `payment_method_status` to show/hide QR Pay.
- Admin: "Incidents & Alerts" section on the Payment Health screen.

## Needs from you
- Whether to also send alerts by email or Telegram (in-panel alerts are included).
- Publish after it's done; UG "Insufficient balance" and the Ez2Topup fee balance still need fixing on their side.
