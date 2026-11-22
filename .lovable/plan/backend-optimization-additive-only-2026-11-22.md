# Backend optimization — additive only

Nothing existing is edited, renamed or deleted. Every item below is a new file, new function or new database object that the current system does not call.

## What gets added

1. **Performance report (read-only)** — new admin-only backend function `backend-insights` that reads the database's own statistics and returns:
   - slowest and most-called queries
   - tables with many full scans and missing-index candidates
   - table sizes, dead rows, unused indexes
   - pending / stuck order and payment counts by age
2. **Function health monitor** — new function `backend-monitor` that pings each live backend function's safe read action, records response time and errors into a new table `backend_metrics`. Run every 10 minutes by a new scheduled job.
3. **Error tracking** — new table `backend_errors` plus a view that groups existing payment events and failed orders by reason, so repeated problems are visible in one place.
4. **Benchmark script** — `scripts/benchmark-backend.ts` measuring response times of public read endpoints (no orders, no payments) before/after any future change.
5. **Read cache helper** — new standalone module `edge-functions/_shared/cache.ts` (in-memory, time-limited) ready for future use; not wired into existing functions.
6. **Admin "Backend health" page** — new tab showing the report, monitor results and grouped errors.
7. **Docs** — `docs/backend-optimization.md` listing every addition, plus a "Needs approval" list.

## Needs your approval (not done)
- Adding database indexes suggested by the report (additive but changes schema performance).
- Plugging the cache into existing product/price reads.
- Any change inside existing functions (e.g. reducing duplicate queries).

## Technical details
- New migration `20261122_backend_observability.sql`: tables `backend_metrics`, `backend_errors`, view `backend_error_summary`, enable `pg_stat_statements` if available, admin-only RLS, service_role full access, pg_cron job using existing Vault key pattern.
- New functions deployed via Management API; existing functions not redeployed.
- Tests for new pure helpers (cache expiry, metric aggregation); full existing suite run to confirm no regressions.
