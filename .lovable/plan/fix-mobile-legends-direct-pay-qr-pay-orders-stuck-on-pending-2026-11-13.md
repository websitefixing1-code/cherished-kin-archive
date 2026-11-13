# Fix Mobile Legends Direct Pay (QR Pay) orders stuck on Pending

## What we know so far
- Wallet Pay sends the order to the Mobile Legends supplier right away. It works, and it will not be touched.
- Direct Pay (shown to customers as "QR Pay") already exists on every product page: Mobile Legends, Free Fire, PUBG, UniPin, Garena, SmileCoin, Roblox, TikTok, Netflix, YouTube, ChatGPT and the design services. Wallet top-up is QR-only by design.
- After a QR payment is confirmed, the code is supposed to send the order to the supplier. A background job every 2 minutes also retries any orders still waiting. The code does both, so the cause is probably in the live backend, not missing code.
- One weak spot is confirmed: if that first send-off fails, nothing retries it straight away, because later payment checks see "already paid" and stop. The order then depends entirely on the background job.

## Step 1 - Confirm the cause on the live backend (no changes made)
- Look at recent stuck Mobile Legends QR orders: payment status, retry count, last supplier error, and whether they were marked for manual delivery.
- Check that the live versions of the payment-callback, payment-status and Mobile Legends delivery functions match the project code.
- Check that the 2-minute retry job and the payment healer are scheduled and actually succeeding, using the scheduler's run history.
- Check the function logs for failed send-offs after payment.

## Step 2 - Fix (Direct Pay only)
Depending on what Step 1 shows:
- If paid orders get stuck after a failed send-off: make payment-callback and payment-status read the supplier send-off response, log failures, and retry the send-off for paid, still-pending Mobile Legends orders even when the payment was already marked paid. The existing claim step stops an order being delivered twice.
- Deploy the fixed functions to the live backend through the existing deploy process.
- If the retry job is missing or failing (for example, a wrong or missing internal key): re-create or repair it.
- If orders are being held for manual delivery because a package isn't linked to a supplier item: list the affected packages so you can link them in the admin panel.
- Wallet Pay code, the wallet order function and the supplier delivery rules stay unchanged. The tested shared copy of the delivery rules stays byte-identical.

## Step 3 - Recover stuck orders
- Re-run delivery for orders that are already paid but still pending, using the existing safe processing step. No new charges are created.

## Step 4 - Verify
- Add tests for the new rule: a paid, pending Mobile Legends order gets sent to the supplier again; an unpaid one never does.
- Run the existing payment and Mobile Legends tests.
- Run the full payment path in testing: create a QR payment, simulate success and failure through the status check, and confirm the order moves from Pending to Processing to Completed, or to Failed with a clear message.
- Confirm Wallet Pay still sends orders the same way it does now.
- A real QR payment needs you to scan and pay a small amount. I'll ask you to do that at the end.

## Technical details
- Files: edge-functions/payment-callback/index.ts (lines 52-58, 25-28), edge-functions/payment-status/index.ts (lines 28, 63-69). These are fixed only if Step 1 confirms the problem.
- Read-only checks: product_orders (manual_delivery, ug_retries, ug_last_error), payments, cron.job, cron.job_run_details, and the deployed function versions.
