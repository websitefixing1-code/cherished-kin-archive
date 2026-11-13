# Fix Mobile Legends pricing sync and the "We couldn't find this payment" error

## What I found so far (checked live)

**Direct payment**
- Payments are created correctly. The last 6 "Pay Directly" attempts (Mobile Legends and other products) all exist, belong to the right customer, have the right amount, and got a QR from the gateway with no errors.
- The backend status check answers correctly for those payments when asked.
- So the break is between "payment created" and "payment page shows it": the page asks twice (read the payment row, then ask the status check), and both answers come back empty for the customer. The payment rows show the page never reached the status check (no check was recorded after creation).
- Most likely cause (not yet confirmed): the page runs its first check before the customer's login has loaded, so the customer is treated as a guest. Guests can't read payments, and the page gives up instead of trying again, showing "couldn't find" right away.

**Mobile Legends pricing**
- The Mobile Legends page takes prices from the UG TopUps product list (UG cost + your markup settings in the UG dashboard).
- The admin "Product Management" screen edits a different set of Selling Price / Cost Price fields. These look like a second price list the customer page doesn't read, which is why changes there don't show up. Still to confirm.

Note: while checking, my status requests marked 2 old unpaid payments (8+ hours old) as failed. That was correct, because the gateway reported them failed.

## Plan

1. **Reproduce in a real browser (first step).** Sign in through the store, start a small direct payment on Mobile Legends and on another product, and record the browser console, network calls and server logs at the moment "couldn't find" appears. This confirms the exact cause before anything is changed. I need you to sign in to the preview (or tell me which account to use).
2. **Fix the payment page**
   - Wait for the customer's login to load before the first check.
   - Never show "couldn't find" after a single failed check. Keep showing "Checking your payment..." and retry for a short time. Show "not found" only when the backend confirms the payment doesn't exist.
   - Make sure every product sends the customer to the same payment ID the database stored. This covers Mobile Legends, the shared Pay Directly bar, the top-up window and the direct-pay window.
3. **Test Direct Payment on every product.** Start a real payment, see the QR, refresh the page, and check that status tracking, the gateway callback, the success page and order placement all work. Wallet checkout gets re-tested too, so it stays exactly as it is now.
4. **Mobile Legends pricing: one source of truth**
   - Confirm which admin screen you use to change Selling and Cost Price.
   - Connect that screen to the same prices the customer page, package cards, checkout, payment amount and UG order use, and remove the duplicate list for Mobile Legends.
   - The backend will keep working out the final price itself (package price, then quantity, then coupon). The payment amount and UG order will use that number, not the one the browser sends.
   - Price changes show up on the customer page automatically, without a reload.
5. **Report back** with the exact cause and what changed.

## Technical details
- PaymentPage: wait for `AuthContext` loading before `getPayment`, retry with backoff, and treat an empty `payment-status` reply as "keep trying", not "not found".
- Check that `navigate('/pay/'+order_id)` in MobileLegends, PaymentChoiceActions, TopUpModal and DirectPayDialog matches `payments.order_id`.
- Pricing: map the admin ProductManagement Mobile Legends rows to the UG pricing settings (custom price per product), or make the customer page read the admin list. Pick one and drop the other. `ug-mlbb` pay/topup keep calculating the price on the server.
- No mock data. Testing uses real small payments with your approval.
