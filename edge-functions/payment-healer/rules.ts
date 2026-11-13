// Pure self-healing rules shared by the payment-healer service and the app.
// edge-functions/payment-healer/rules.ts must stay byte-identical (enforced by a test).

export type ErrorClass = "temporary" | "permanent" | "unknown";

const TEMPORARY = ["timeout", "timed out", "gateway_timeout", "network", "unreachable", "econnreset", "rate_limited", "rate limit", "503", "502", "504", "provider_unavailable", "connection_error"];
const PERMANENT = ["merchant_balance_low", "not enough wallet balance", "insufficient", "invalid", "unauthorized", "forbidden", "auth", "not configured", "amount", "provider_order_failed"];

/** Temporary errors may be retried automatically; permanent and unknown ones are escalated. */
export function classifyError(message?: string | null): ErrorClass {
  const m = String(message ?? "").toLowerCase();
  if (!m) return "unknown";
  if (PERMANENT.some((k) => m.includes(k))) return "permanent";
  if (TEMPORARY.some((k) => m.includes(k))) return "temporary";
  return "unknown";
}

/** Retry delays in minutes after each failed attempt. After the last one the incident escalates. */
export const RETRY_DELAYS_MIN = [2, 4, 8, 16] as const;
export const MAX_RETRIES = RETRY_DELAYS_MIN.length;

/** Minutes until the next retry, or null when retries are exhausted (escalate). */
export function nextRetryDelayMin(attempts: number): number | null {
  if (!Number.isInteger(attempts) || attempts < 0) return null;
  return attempts < MAX_RETRIES ? RETRY_DELAYS_MIN[attempts] : null;
}

/** QR Pay is paused when this many attempts fail inside the window, or immediately on an empty fee balance. */
export const QR_FAILURE_THRESHOLD = 3;
export const QR_FAILURE_WINDOW_MS = 10 * 60_000;

export interface Attempt { ok: boolean; at: string | number; reason?: string | null }

export function shouldPauseQr(attempts: readonly Attempt[], now: number = Date.now()): { pause: boolean; reason: string | null } {
  const recent = attempts.filter((a) => now - new Date(a.at).getTime() >= 0 && now - new Date(a.at).getTime() <= QR_FAILURE_WINDOW_MS);
  const lastOk = recent.filter((a) => a.ok).map((a) => new Date(a.at).getTime());
  const latestOk = lastOk.length ? Math.max(...lastOk) : -Infinity;
  const failsAfterOk = recent.filter((a) => !a.ok && new Date(a.at).getTime() > latestOk);
  if (failsAfterOk.some((a) => a.reason === "merchant_balance_low")) return { pause: true, reason: "merchant_balance_low" };
  if (failsAfterOk.length >= QR_FAILURE_THRESHOLD) return { pause: true, reason: "repeated_failures" };
  return { pause: false, reason: null };
}

/** Only a provider-confirmed success may ever mark a payment as paid. */
export function canMarkPaid(providerStatus?: string | null): boolean {
  return String(providerStatus ?? "").toUpperCase() === "SUCCESS";
}

/** A pending QR payment is reconciled with the provider once it is this old (and younger than the max age). */
export const RECONCILE_MIN_AGE_MS = 3 * 60_000;
export const RECONCILE_MAX_AGE_MS = 24 * 60 * 60_000;

export function needsReconcile(status: string, createdAt: string | number, now: number = Date.now()): boolean {
  if (!["PENDING", "SCANNED"].includes(String(status).toUpperCase())) return false;
  const age = now - new Date(createdAt).getTime();
  return age >= RECONCILE_MIN_AGE_MS && age <= RECONCILE_MAX_AGE_MS;
}

/** The same problem seen this many times within an hour becomes an alert even if each one healed. */
export const RECURRING_THRESHOLD = 3;

export function shouldEscalate(i: { errorClass: ErrorClass; attempts: number; occurrencesLastHour: number }): boolean {
  if (i.errorClass !== "temporary") return true;
  if (i.attempts >= MAX_RETRIES) return true;
  return i.occurrencesLastHour >= RECURRING_THRESHOLD;
}

// ---------- Security monitoring ----------
export const MAX_ORDERS_PER_WINDOW = 5;
export const ORDER_BURST_WINDOW_MS = 10 * 60_000;

export type SecurityFlag = "amount_mismatch" | "order_burst" | "duplicate_reference";

/** Paid less than the order price (1 paisa tolerance). */
export function isAmountMismatch(paid: number, expected: number): boolean {
  if (!Number.isFinite(paid) || !Number.isFinite(expected)) return true;
  return paid + 0.01 < expected;
}

/** More than the allowed number of orders by one account inside the window. */
export function isOrderBurst(orderTimes: readonly (string | number)[], now: number = Date.now()): boolean {
  return orderTimes.filter((t) => now - new Date(t).getTime() >= 0 && now - new Date(t).getTime() <= ORDER_BURST_WINDOW_MS).length > MAX_ORDERS_PER_WINDOW;
}

/** Provider references used by more than one payment. */
export function duplicateReferences(refs: readonly (string | null | undefined)[]): string[] {
  const seen = new Map<string, number>();
  for (const r of refs) if (r) seen.set(r, (seen.get(r) ?? 0) + 1);
  return [...seen].filter(([, n]) => n > 1).map(([r]) => r);
}

/** Payment success rate (0–100) or null when there were no attempts. */
export function successRate(ok: number, total: number): number | null {
  return total > 0 ? Math.round((ok / total) * 1000) / 10 : null;
}
