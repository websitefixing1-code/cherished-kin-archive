/**
 * Pure Mobile Legends → UG TopUps fulfillment rules.
 *
 * This file has NO imports so the exact same code can be shipped inside the
 * `ug-mlbb` Supabase Edge Function (copied as `ug-mlbb/fulfillment.ts` at
 * deploy time) and unit-tested here with vitest.
 *
 * Contract source: UG TopUps Reseller API documentation
 * (POST /v1/mlbb/topup, GET /v1/orders/{order_id}, error codes table).
 */

/** UG product ids currently published at GET /v1/products for MLBB. */
export const UG_KNOWN_PRODUCTS: readonly string[] = [
  "MLBB-55", "MLBB-86", "MLBB-165", "MLBB-172", "MLBB-257", "MLBB-275",
  "MLBB_565", "MLBB-706", "MLBB-2195", "MLBB-3688", "MLBB-5532", "MLBB-9288",
  "MLBB-01", "MLBB-02", "MLBB-03",
];

/** Store packs that UG does not sell as one product: sent as several UG orders. */
export const UG_COMBO_MAP: Readonly<Record<string, readonly string[]>> = {
  "MLBB-3WP": ["MLBB-02", "MLBB-02", "MLBB-02"],
  "MLBB-343": ["MLBB-257", "MLBB-86"],
  "MLBB-429": ["MLBB-257", "MLBB-172"],
  "MLBB-514": ["MLBB-257", "MLBB-257"],
  "MLBB-1050": ["MLBB-706", "MLBB-257", "MLBB-86"],
  "MLBB-1412": ["MLBB-706", "MLBB-706"],
};

const DIAMOND_MAP: Readonly<Record<number, readonly string[]>> = {
  55: ["MLBB-55"],
  86: ["MLBB-86"],
  165: ["MLBB-165"],
  172: ["MLBB-172"],
  257: ["MLBB-257"],
  275: ["MLBB-275"],
  343: UG_COMBO_MAP["MLBB-343"],
  429: UG_COMBO_MAP["MLBB-429"],
  514: UG_COMBO_MAP["MLBB-514"],
  565: ["MLBB_565"],
  706: ["MLBB-706"],
  1050: UG_COMBO_MAP["MLBB-1050"],
  1412: UG_COMBO_MAP["MLBB-1412"],
  2195: ["MLBB-2195"],
  3688: ["MLBB-3688"],
  5532: ["MLBB-5532"],
  9288: ["MLBB-9288"],
};

/** Packs the owner delivers by hand (no matching UG product). */
const MANUAL_PATTERNS: readonly RegExp[] = [/high[\s-]*value/i, /super\s*value/i, /twilight/i];

export type UgResolution =
  | { kind: "auto"; items: string[] }
  | { kind: "manual"; reason: string };

export function resolveUgProducts(
  packageName?: string | null,
  providerId?: string | null,
  quantity?: number | string | null,
): UgResolution {
  const name = String(packageName ?? "").trim();
  const norm = name.toLowerCase();
  const pid = String(providerId ?? "").trim().toUpperCase();

  if (MANUAL_PATTERNS.some((re) => re.test(name))) {
    return { kind: "manual", reason: `"${name}" has no UG product; deliver manually` };
  }
  if (pid && UG_COMBO_MAP[pid]) return { kind: "auto", items: [...UG_COMBO_MAP[pid]] };
  if (pid && UG_KNOWN_PRODUCTS.includes(pid)) return { kind: "auto", items: [pid] };

  if (/3\s*weekly\s*pass/.test(norm)) return { kind: "auto", items: [...UG_COMBO_MAP["MLBB-3WP"]] };
  if (/weekly\s*pass/.test(norm)) return { kind: "auto", items: ["MLBB-02"] };
  if (/weekly\s*elite/.test(norm)) return { kind: "auto", items: ["MLBB-01"] };
  if (/monthly\s*epic|epic\s*monthly/.test(norm)) return { kind: "auto", items: ["MLBB-03"] };

  const m = norm.match(/(\d+)\s*diamond/);
  const qty = m ? parseInt(m[1], 10) : Number(quantity) || 0;
  const mapped = DIAMOND_MAP[qty];
  if (mapped) return { kind: "auto", items: [...mapped] };

  return { kind: "manual", reason: `"${name || "unknown pack"}" is not mapped to a UG product` };
}

/** UG error codes after which the order definitely was NOT placed and should not be resent. */
export const UG_PERMANENT_CODES: readonly string[] = [
  "MISSING_CREDENTIALS", "INVALID_API_KEY", "INVALID_API_SECRET", "API_KEY_REVOKED",
  "RESELLER_INACTIVE", "SUBSCRIPTION_EXPIRED", "MISSING_PRODUCT", "MISSING_UID", "MISSING_ZONE",
  "INVALID_UID", "INVALID_ZONE", "PRODUCT_NOT_FOUND", "INSUFFICIENT_BALANCE", "PLAYER_NOT_FOUND",
  "VERIFICATION_FAILED", "PROVIDER_ORDER_FAILED",
];

/** UG did not place the order and said it is safe to try again later. */
export const UG_RETRYABLE_CODES: readonly string[] = ["RATE_LIMITED", "PROVIDER_UNAVAILABLE"];

/**
 * completed  – UG confirmed the diamonds were delivered
 * accepted   – UG created the order but it is still pending/processing
 * failed     – UG rejected it; nothing was delivered for this item
 * retryable  – UG rejected it temporarily; nothing was placed
 * uncertain  – we cannot tell whether UG placed it (timeout, 5xx, malformed reply) – never resend automatically
 */
export type UgItemState = "completed" | "accepted" | "failed" | "retryable" | "uncertain";

export interface UgItemResult {
  state: UgItemState;
  ugOrderId: string | null;
  code: string | null;
  message: string | null;
}

// deno-lint-ignore no-explicit-any
type AnyBody = any;

/** Map a UG order status (from topup or GET /v1/orders) to our item state. */
export function stateFromUgStatus(status: unknown): UgItemState {
  const s = String(status ?? "").toLowerCase();
  if (s === "completed") return "completed";
  if (s === "failed" || s === "refunded") return "failed";
  return "accepted";
}

/** Classify one POST /v1/mlbb/topup reply. */
export function classifyTopupResponse(httpStatus: number, body: AnyBody): UgItemResult {
  const b = body && typeof body === "object" ? body : {};
  const ugOrderId = b.order_id ? String(b.order_id) : null;
  const code = b.error?.code ? String(b.error.code) : null;
  const message = b.error?.message ? String(b.error.message) : b.message ? String(b.message) : null;

  if (b.success === true) {
    const state = stateFromUgStatus(b.status);
    if (state === "accepted" && !ugOrderId) return { state: "uncertain", ugOrderId, code: "NO_ORDER_ID", message: "UG accepted without an order id" };
    return { state, ugOrderId, code: state === "failed" ? code ?? "UG_FAILED" : null, message };
  }
  if (b.success === false && code) {
    if (code === "CONNECTION_ERROR") return { state: "uncertain", ugOrderId, code, message };
    if (UG_RETRYABLE_CODES.includes(code)) return { state: "retryable", ugOrderId, code, message };
    if (UG_PERMANENT_CODES.includes(code)) return { state: "failed", ugOrderId, code, message };
    if (httpStatus >= 400 && httpStatus < 500 && !ugOrderId) return { state: "failed", ugOrderId, code, message };
    return { state: "uncertain", ugOrderId, code, message };
  }
  return { state: "uncertain", ugOrderId, code: code ?? "BAD_RESPONSE", message: message ?? `Unexpected UG reply (HTTP ${httpStatus})` };
}

/**
 * completed  – every item delivered → mark order Completed
 * processing – every item placed, some still in progress → poll UG later
 * refund     – first item rejected, nothing placed → refund wallet / flag direct payment
 * retry      – temporary UG refusal, nothing placed → back to pending for the next sweep
 * review     – partly delivered or unknown result → flag for the team, never auto-refund or resend
 */
export type UgOutcome = "completed" | "processing" | "refund" | "retry" | "review";

export function decideOutcome(items: readonly Pick<UgItemResult, "state">[], totalItems: number): UgOutcome {
  if (totalItems <= 0) return "review";
  const placed = items.filter((i) => i.state === "completed" || i.state === "accepted").length;
  const bad = items.find((i) => i.state === "failed" || i.state === "retryable" || i.state === "uncertain");
  if (bad) {
    if (placed > 0) return "review";
    if (bad.state === "failed") return "refund";
    if (bad.state === "retryable") return "retry";
    return "review";
  }
  if (items.length < totalItems) return "review";
  return items.every((i) => i.state === "completed") ? "completed" : "processing";
}

/** Max automatic retries after RATE_LIMITED / PROVIDER_UNAVAILABLE before handing to the team. */
export const UG_MAX_RETRIES = 5;

/**
 * UG catalog id (row in ug_products) whose selling price drives a store pack's price.
 * Combo packs use their combo id (e.g. "MLBB-343"); manual packs return null.
 */
export function ugCatalogIdForPackage(packageName?: string | null, quantity?: number | string | null): string | null {
  const r = resolveUgProducts(packageName, null, quantity);
  if (r.kind !== "auto") return null;
  if (r.items.length === 1) return r.items[0];
  const key = r.items.join("|");
  for (const [id, items] of Object.entries(UG_COMBO_MAP)) {
    if (items.join("|") === key) return id;
  }
  return null;
}

/** Repeat the UG items when one store order buys the same pack several times (max 10 UG orders). */
export function expandForPurchaseQuantity(items: readonly string[], purchaseQuantity: unknown): string[] | null {
  const n = Number(purchaseQuantity ?? 1) || 1;
  if (!Number.isInteger(n) || n < 1) return null;
  const out: string[] = [];
  for (let i = 0; i < n; i++) out.push(...items);
  return out.length <= 10 ? out : null;
}
