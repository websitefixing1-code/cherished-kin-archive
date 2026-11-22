# Backend optimization (additive only)

No existing function, table, endpoint or payment/order logic was changed.

## Added
- `edge-functions/migrations/20261122_backend_observability.sql` — tables `backend_metrics`, `backend_errors`; admin-only read functions `backend_insights()` and `backend_error_summary()`; `prune_backend_metrics()`; cron job `backend-monitor` every 10 minutes.
- `edge-functions/backend-monitor` — checks every backend function with a preflight request (no business logic runs) plus a database round-trip; stores latency and errors.
- `edge-functions/_shared/cache.ts` (mirror `src/lib/backend/cache.ts`) — TTL cache with single-flight loading. Not wired in.
- `src/lib/backend/metrics.ts` — uptime / p50 / p95 summaries.
- Admin → System Health → **Backend Health** tab (`src/components/admin/BackendHealth.tsx`). Only integration point: one new tab in `SystemHealthHub.tsx`.
- `scripts/benchmark-backend.ts` — latency benchmark of safe endpoints.

## Needs explicit approval (not done)
- Create indexes for tables flagged "May need index".
- Use the cache for product/price reads in existing functions.
- Reduce duplicate queries inside existing functions.
