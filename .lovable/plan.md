# Mobile Legends Auto / Manual delivery switch

## What you get
- A new **"Mobile Legends Auto Delivery"** ON/OFF switch at the top of the Mobile Legends (UG) admin page, showing the current mode and who changed it last.
- **ON (Automatic):** exactly today's behaviour. Paid orders go to the Mobile Legends API automatically.
- **OFF (Manual):** paid Mobile Legends orders stay **Pending** and are never sent to the API. You complete them yourself with the existing "Mark completed" button in Order Management. Customers still pay normally with Wallet Pay or QR Pay, and their money is recorded as now.
- Switching back ON: orders still Pending get picked up by the existing 2-minute retry job. Orders you completed by hand are never sent again.
- Default is **ON**, so nothing changes until you switch it off.

## What stays untouched
- Payment creation, QR, callbacks, wallet charging, price checks: no changes.
- The Mobile Legends API calls, delivery rules and pricing: no changes.
- Every other game: no changes.

## Technical details
- New separate module:
  - Database: a single-row `mlbb_fulfillment_mode` table (`auto_enabled boolean default true`, `updated_by`, `updated_at`). Admins can read and change it, the service role can read it, and customers have no access. The table is created with explicit GRANTs and RLS.
  - `edge-functions/_shared/mlbbMode.ts`: `isMlbbAutoEnabled()` reads the flag. If the read fails, it treats the mode as **Automatic**, so an outage never silently stops deliveries.
  - `src/components/admin/MlbbModeToggle.tsx`: the switch, plus a toast when it changes.
- The only edit to existing code is one guard line at the start of two `ug-mlbb` actions, `process-product-order` and `refresh-pending` (store-order sweep). When Manual mode is on, they return `{ success: true, manual: true }` without claiming or sending the order. This single point covers every caller (payment-callback, payment-status, wallet checkout, cron) without editing them, and the order and payment rows are not touched. The fulfillment.ts file that must stay byte-identical is not edited.
- In Manual mode, the customer's order page shows the normal "Pending / being processed" message.
- Tests: the mode reader defaults to Automatic, and in Manual mode the guard skips sending. Then deploy `ug-mlbb` with the Management API and check both modes on the live backend with a dry run. No real order is sent.
