# Fix automatic Mobile Legends top-ups (Wallet Pay and QR Pay)

## What I found (checked on your live system)
- **Your UG key and secret work.** UG answered the status and balance checks, and its product list loads.
- **QR Pay already sends orders to UG.** Once a QR payment is confirmed, your payment service hands the order to the Mobile Legends top-up service, and UG delivers it. All 4 QR orders were 55 diamonds, and all 4 were delivered automatically. That's why 55 looked like the only pack that works.
- **Wallet Pay never sends orders to UG. This is the main bug.** A wallet order is saved as "pending" and nothing passes it on to UG. Of 104 completed wallet orders, only 2 were delivered automatically, both after someone clicked "Check pending". Your team finished the other 102 by hand. 165, 257, 86, Weekly Pass and the rest fail on Wallet Pay for this reason, not because the packs are set up wrong.
- **Nothing retries missed orders.** No automatic check runs, so an order only moves if a customer or admin triggers it.
- **Pack mapping (store pack → UG product):**
  - These match UG directly: 55, 86, 165, 172, 257, 275, 565, 706, 2195, 3688, 5532, 9288, Weekly Pass, Weekly Elite and Epic Monthly.
  - These are sent as two or three UG packs: 343, 429, 514, 1050, 1412 and 3 Weekly Pass.
  - **High-Value pass** points to a UG product that doesn't exist, so it would always fail. As you chose, it will stay manual.
  - **Twilight Pass** has no UG product, so it also stays manual.
  - The "165 Diamonds" price entry stores 420 as its diamond count. This doesn't change delivery, but I'll correct it to 165.
- **Safety gaps in the current top-up service:**
  - The QR payment service can trigger the same order twice at the same moment, which risks sending it to UG twice.
  - An order is marked "Completed" when UG accepts it, even if UG still says "processing".
  - If one part of a two-pack order fails, the customer is refunded in full even though part was delivered.

## What I'll change
1. **Wallet Pay sends to UG right away.** After the wallet is charged, the order goes straight to UG. The customer sees "Processing", then "Completed" when UG confirms delivery.
2. **Automatic check every 2 minutes.** It catches any order whose page was closed or whose connection dropped, for both payment methods. "Check pending" stays as a manual backup.
3. **Each order is sent to UG only once.** Before sending, the top-up service claims the order, so a second trigger at the same moment does nothing.
4. **"Completed" only after UG confirms delivery.** If UG says pending or processing, the order stays "Processing" and the 2-minute check asks UG again.
5. **Safer failure handling:**
   - If UG rejects the order before anything is delivered, the wallet amount is refunded and the customer is told.
   - Partly delivered or unclear orders are flagged for your team, with no automatic refund.
   - A dropped connection is never resent automatically, to avoid double delivery.
6. **Manual packs stay manual.** High-Value pass and Twilight Pass are marked "manual delivery" and skipped by the automatic check.
7. **Fix the "165 Diamonds" count** in your prices.

## How I'll verify
- Automated tests for pack mapping (every store pack, including two- and three-pack orders), sending only once, "Completed" only on UG's word, and refunds versus flagging.
- Type check, lint and production build.
- Live checks with no order: UG status and balance, and a dry run of the 2-minute check.
- **One real Wallet Pay test:** 55 diamonds to your Player ID, about Rs 125 of UG balance. I'll confirm the store order turns "Completed" with UG's order number. QR Pay won't get a real test, as you chose, so I'll report it as unconfirmed. It does use the same sending step that already delivered your 4 QR orders.
- A final report marking each check as pass, fail or blocked.

## What I need from you before the real test
- The **Player ID and Zone ID** to receive the 55 diamonds.
- A **customer account with at least Rs 150 wallet balance** to place the test order with.

## Technical details
- Root cause: `MobileLegends.tsx` wallet path calls `createOrder` → `place_order` (status `pending`). Nothing calls `ug-mlbb` `process-product-order`. `payment-callback`/`payment-status` call it only for QR. There is no pg_net or pg_cron on the database.
- Frontend: after a successful wallet `createOrder` for `mobile_legends`, call `callUG("process-product-order", { id })`. The success modal shows the returned status. Polling uses the existing order fetch.
- `ug-mlbb` (live v31 source pulled read-only; a backup is kept for rollback). The source is added to the repo under `supabase/functions/ug-mlbb/`, with the pack resolver in a pure, vitest-tested module:
  - atomic claim `update product_orders set status='processing' where id=? and status='pending' returning id`, so only one caller sends;
  - complete only when UG `status === 'completed'`; otherwise store `ug_order_id` in metadata and poll `GET /v1/orders/{id}`;
  - `refresh-pending` also refreshes processing product orders that have a UG id and skips `metadata.manual_delivery`;
  - refund only on a permanent error with zero items delivered, as a single atomic balance increment; partial or unknown results are flagged in metadata;
  - remove the `high-value → MLBB-04` mapping.
- Deploy via the Supabase Management API (`functions/deploy`) using the saved external management token.
- Scheduler: enable `pg_cron` + `pg_net`; one cron job every 2 min posts `{action:"refresh-pending"}` to `ug-mlbb` with the internal key read from Supabase Vault. Additive only: no table or column changes.
- Data: `update game_product_prices set quantity=165 where package_id='ml_d3'`.
- `AGENTS.md` and `roadmap.md` updated.
