# Fix: Pay Directly still credits the wallet instead of creating the order

## What I found (checked in live data)

- Every successful Pay Directly product payment in the last 3 days (8 payments: Weekly Membership, 240 / 50 / 25 Diamonds) went to the wallet. **None of them had the order details attached.** The server only creates the order when those details are attached. When they are missing, it falls back to the old "add to wallet" behaviour.
- The server step that attaches the order works. I ran it as a real customer in a practice transaction, then undid it, and it succeeded. The version of the store on the Lovable site also contains the new checkout code.
- The customers who paid are using an **older version of the store**. Their follow-up wallet orders have old-style order numbers like `shiryarokka2074-e2a`, which the current code can no longer create. So babagamingstore.com (Hostinger) is still running a build from before the fix, and that build never sends the order details.
- 5 of the 8 customers then bought the product again with their wallet credit. 3 payments never became an order, and the money is still in those customers' wallets: BG832001 (Rs 60), BG563039 (Rs 35), BG779757 (Rs 215).

So there are two causes: the live domain is running old code, and the server still allows a wallet fallback for product payments. Fixing only one would let this happen again.

## The fix

### 1. Make the server enforce it, whatever version the customer is using
- **Send the order with the payment, in one step.** Pay Directly will send the product, package, quantity, Player ID and coupon together with the payment request. The server saves them in the same moment it creates the QR. There is no separate second step that can be missed. The current second step stays as a backup only.
- **Never credit the wallet for a product payment.** When a product payment is confirmed:
  - If the order details are there, the order goes into Order Management as Paid / pending delivery, using the same Order ID as the payment. This already works.
  - If the details are missing (an old version of the store), an order is **still created in Order Management**. It gets the product name, amount, customer and Order ID, and is marked **"Paid directly – order details missing, contact customer"**. The wallet is not touched.
  - Wallet top-ups (purpose "topup") keep adding credit as before. Mobile Legends stays as it is.
- Repeated confirmations still create only one order. That protection already exists and stays in place.

### 2. Order Management
- Direct-paid orders get a clear **"Paid directly"** badge with the payment Order ID.
- Orders with missing details get a red **"Needs details"** badge, so the team can contact the customer for their Player ID.

### 3. The 3 payments that went to wallets
- I will list them for you in the Admin Panel. I will **not** move customers' money automatically. You decide per customer whether to place the order (and deduct the credit) or leave the credit where it is.

### 4. Update babagamingstore.com
- The live domain needs the latest version of the store, pushed to `main` and redeployed on Hostinger. Until that happens, step 1 still protects you: product payments from the old version become "Needs details" orders instead of wallet credit.

## How I will test it
- Practice payments in a database transaction that gets undone, so nothing is left behind:
  - with order details: 1 order, no wallet change
  - without order details: 1 "Needs details" order, no wallet change
  - confirmed twice: still 1 order
  - wallet top-up: still adds credit
- Check that a fresh Pay Directly request on the server saves the order details right away.

## Technical details
- `create-payment` edge function: accept an `order` object (product_category, product_name, package_name, quantity, product_details, coupon_code) and validate it when `purpose = 'product'`. Write it to `payments.request_metadata.order` and set `order_status = 'awaiting_payment'` in the same insert. Redeploy it together with `_shared`.
- `src/lib/paymentApi.ts` `createPayment`: add an `order` field. `PaymentChoiceActions.tsx` passes `pendingOrder` in the payment request and keeps the `link_direct_order` RPC as a backup only.
- New migration that replaces `complete_ez_payment`: when `purpose = 'product'` and there is no draft, insert into `product_orders` (order_number = payment.order_id, payment_method 'direct', credits_deducted 0, metadata `{paid_directly, needs_details: true, payment_order_id}`, admin_remarks set). The wallet credit branch only runs when `purpose = 'topup'`. Keep the row lock, the `credited` check and the ±0.01 amount check.
- `OrderManagement.tsx`: badges based on `payment_method = 'direct'` and `metadata.needs_details`.
- Admin list of the 3 past affected payments: a read-only query in Payment Management, filtered to `purpose = 'product'`, credited, with no linked order.
