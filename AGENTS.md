<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep the imported Baba Gaming TanStack route and view structure intact because it is the application's established navigation architecture.
- Treat `https://babagamingstore.com` as the canonical production origin and generate public, authentication, and payment return URLs from the shared site URL helper so preview hosts never leak into customer links.

- Payment errors: customers only see friendly text from the backend; full technical details go to payments diagnostic columns and the admin-only payment_events table. Why: support needs raw data, customers need clarity.
- Wallet order prices are recomputed in place_order from game_product_prices. Why: never trust browser-sent prices.

- Backend is the external Supabase project only; never enable Lovable Cloud or add its generated integrations. Why: owner requirement.
- External Supabase credential checks run server-side in src/lib/supabaseConnectionTest.server.ts (Management API + direct Postgres via the project pooler). Why: secrets never touch the browser beyond the admin form.
- Keep recovery flows in dedicated TanStack routes and build authentication return links with the shared production URL helper, so email links work consistently without leaking preview hosts.
- Keep request allowlists and pure payload validation in testable helper modules, so malformed input is rejected before external side effects.
- External Edge Function source lives in `edge-functions/` and is deployed with the Supabase Management API `functions/deploy`; `edge-functions/ug-mlbb/fulfillment.ts` must stay byte-identical to `src/lib/ugMlbbFulfillment.ts` (enforced by a test). Why: one tested copy of the UG rules on the external backend.
- Mobile Legends selling prices are edited in the UG admin tab (`ug_products`) and pushed to `game_product_prices` by the `ug-mlbb` push-prices / sync-products actions. Why: the storefront and `place_order` read only `game_product_prices`.
- Store orders reach UG only through `ug-mlbb` process-product-order (atomic pending→processing claim); a pg_cron job every 2 minutes runs refresh-pending using the Vault secret `ug_internal_key`. Why: a single sender prevents duplicate deliveries.
- Payment health and recovery share an owner-scoped database lease and authenticate scheduled requests with PAYMENT_INTERNAL_KEY matching the Vault scheduler credential. Why: overlapping probes and mismatched scheduler credentials must not disrupt payments.
- Ez2Topup settlements require authoritative status, paid amount and a unique provider reference; ambiguous QR creation is reconciled, never blindly recreated; a never-issued QR is closed as gateway_timeout only after expiry so it stays reconcilable. Why: timeouts must not cause duplicate charges or unverified success.
- Mobile Legends Auto/Manual mode uses `mlbb_fulfillment_mode` through `_shared/mlbbMode.ts` (byte-identical to `src/lib/mlbbMode.ts`), gating every top-up send/retry and player-info; processing-mode exposes only the public boolean. Unavailable name checks and authoritative account-level top-up refusals persist Manual and audit the change, while invalid IDs stay validation errors; entirely unsent claims are released, partial/ambiguous deliveries require review. Missing or unreadable settings mean Manual. Why: backend enforcement prevents stale frontend flags and service outages from sending orders or blocking manual checkout without changing payments.
