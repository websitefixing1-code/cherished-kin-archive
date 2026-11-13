# Payment system check, fixes, testing and monitoring (Free Fire and Mobile Legends)

## What I found in your live store

1. **QR Pay keeps failing because the payment company (Ez2Topup) isn't reliable.**
   - 25 Oct: 52 QR attempts were refused with "Not enough wallet balance". Your fee balance with Ez2Topup was empty.
   - 29 Oct to 3 Nov: about 30 attempts failed because Ez2Topup didn't answer within 15 seconds or refused the connection. This includes 12 failures in about 2 minutes today (3 Nov, 06:49–06:51).
   - Most QR payments still work: 108 successful payments in the last 10 days.
2. **"We couldn't prepare your order for QR payment".** After the QR is created, the browser makes a second, separate call to attach the order to the payment. That call is refused when the payment can't be found under the expected order number, or when it's no longer waiting for payment. It's unnecessary: the order details are already sent together with the QR request. Removing this extra step removes the error.
3. **Free Fire orders are not cancelled automatically.** All 3 cancelled Free Fire orders were cancelled by hand by an admin, with a reason. Free Fire has no automatic delivery service, so paid orders wait for your team.
4. **Wallet orders keep a temporary order number** (like "gsmkaran.com-710") and no cost price, because the database blocks the browser from updating them. One customer paid twice for the same Rs 215 order.
5. **The "Test Connection" errors.** The UG tab and the external database check fail in different ways depending on which part is down: the payment company, UG, or the database login. Today those errors aren't explained. I will confirm each case during the build.

## What I will build and fix

**QR Pay (Direct Pay)**
- Remove the separate "prepare order" step. The order is saved together with the payment, in one step on the server.
- If Ez2Topup times out, try again automatically once with a longer wait. Only then show "QR Pay is busy, please try again in a minute or use Wallet Pay".
- When the payment company reports an empty fee balance, admins are alerted right away.

**Wallet Pay**
- The BG order number and cost price are set by the database when the order is created.
- If the same pack is ordered for the same Player ID within 10 minutes, the customer must confirm before paying again.
- Free Fire success screen and order history say "Paid – waiting for delivery".
- Mobile Legends keeps the automatic UG delivery that's already live.

**New "Payment Tests" page in the admin Payment section**
- **Gateway test:** creates a real Rs 1 QR with Ez2Topup and checks its status. Nobody is charged unless someone scans it.
- **Wallet Pay test:** runs a full order for any pack inside a test that is undone straight away. It checks the price, the wallet charge, the order number and the pending status. No money moves.
- **Product check:** runs all Free Fire and Mobile Legends packs one by one. For each pack it checks the price, whether it's active, and whether its UG product exists and matches (Mobile Legends). It also creates a test QR for each pack. Results show pass or fail per pack and per payment method.
- **UG test:** checks the connection, your balance and the product list. Each error is explained, for example "wrong key", "UG not answering" or "UG out of balance".

**Automatic health check every hour**
- Runs the gateway test, the UG test, the Wallet Pay test and the product check in the background.
- Every failure is saved and shown in a **Payment Health** log in the admin panel. Each entry shows the payment method (QR Pay / Wallet Pay / UG), the affected product and pack, the exact error message, the time, and a plain reason when known (fee balance empty, gateway timeout, price missing, UG product missing, and so on).
- Real customer payment failures are added to the same log as they happen. Admins get a notification, at most one per problem per hour.
- Free Fire orders still waiting after 15 minutes also trigger an alert.

## Final testing report (delivered after the build)
- A table of every Free Fire and Mobile Legends pack, with a QR Pay result and a Wallet Pay result for each.
- Gateway, UG and scheduled-check results, with a list of anything still failing and why.
- Limits:
  - A real paid QR order needs someone to scan and pay. I can test everything up to the QR and the payment check, but not the scan itself.
  - Free Fire delivery stays manual unless you send me a Free Fire top-up provider's API document.
  - You must keep your Ez2Topup fee balance topped up.

## Technical details
- `create-payment` edge function: write the order into `payments.request_metadata.order` atomically, with `order_status='awaiting_payment'`. Return the server order_id, and stop the client from overwriting it. Retry once with a 25s timeout on fetch abort or network errors. Map "Not enough wallet balance" to the code `merchant_balance_low`. Remove the `link_direct_order` call from `PaymentChoiceActions` (keep the RPC for compatibility).
- Migration (additive):
  - `assign_order_number_and_cost` BEFORE INSERT trigger on `product_orders`.
  - `payment_health_checks` table with method, product_category, package, status, error_message, reason, checked_at, plus admin-only RLS.
  - `run_wallet_order_dry_run(package_id)`, an admin-only SECURITY DEFINER function. It runs the `place_order` logic in a subtransaction with rollback, using a savepoint/exception block.
  - pg_cron hourly job that calls a new `payment-health` edge function with the Vault internal key.
- New `payment-health` edge function (deployed via Management API, verify_jwt=false, accepts admin JWT or internal key). Actions: gateway, ug, wallet-dry-run, packages, all. It writes results to `payment_health_checks` and `notifications`, throttled per problem.
- Admin UI: `PaymentTests.tsx` and `PaymentHealthLog.tsx` under the existing Payment admin section. Routes and views stay as they are.
- Pure helpers with unit tests: error-to-reason mapping, duplicate-order rule, pack-mapping check.
- Run all existing tests, the type check and the live function checks. Add roadmap.md entries when the build starts.
