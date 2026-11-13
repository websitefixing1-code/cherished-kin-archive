/**
 * Pure payment-monitoring rules. NO imports: this exact file is also shipped as
 * `edge-functions/payment-health/rules.ts` (byte-identical, enforced by a test).
 */

export type HealthReason =
  | "merchant_balance_low"
  | "gateway_timeout"
  | "gateway_unreachable"
  | "gateway_error"
  | "ug_bad_credentials"
  | "ug_out_of_balance"
  | "ug_not_answering"
  | "ug_subscription_expired"
  | "price_missing"
  | "pack_inactive"
  | "ug_product_missing"
  | "manual_pack"
  | "wallet_order_failed"
  | "unknown";

/** Plain-language explanation shown in the admin Payment Health log. */
export const REASON_TEXT: Record<HealthReason, string> = {
  merchant_balance_low: "Ez2Topup fee balance is empty – top it up so QR Pay works.",
  gateway_timeout: "Ez2Topup did not answer in time (QR Pay busy).",
  gateway_unreachable: "Could not connect to Ez2Topup.",
  gateway_error: "Ez2Topup refused the request.",
  ug_bad_credentials: "UG rejected the API key/secret – check the UG secrets.",
  ug_out_of_balance: "UG says the account is out of balance – contact UG or top up.",
  ug_not_answering: "UG did not answer.",
  ug_subscription_expired: "UG reseller subscription expired.",
  price_missing: "This pack has no valid price.",
  pack_inactive: "This pack is turned off in the store.",
  ug_product_missing: "No matching UG product – this pack cannot be delivered automatically.",
  manual_pack: "Delivered by hand (no UG product). This is expected.",
  wallet_order_failed: "A Wallet Pay order for this pack could not be created.",
  unknown: "Unexpected error – see the message.",
};

/** Map a raw gateway / provider message to a reason code. */
export function reasonForMessage(message: unknown): HealthReason {
  const m = String(message ?? "");
  if (/not enough wallet balance|merchant_balance_low/i.test(m)) return "merchant_balance_low";
  if (/insufficient[_ ]balance/i.test(m)) return "ug_out_of_balance";
  if (/subscription[_ ]expired/i.test(m)) return "ug_subscription_expired";
  if (/unauthori[sz]ed|invalid[_ ]credentials|forbidden|invalid api key|signature/i.test(m)) return "ug_bad_credentials";
  if (/timed out|timeout|aborted/i.test(m)) return "gateway_timeout";
  if (/error sending request|connection|dns|refused|reset|unreachable/i.test(m)) return "gateway_unreachable";
  return m ? "gateway_error" : "unknown";
}

export interface UgHealthLike {
  products_ok?: boolean;
  auth_ok?: boolean;
  orders_ok?: boolean;
  auth_error?: { code?: string; message?: string } | null;
  blocker?: { code?: string; message?: string } | null;
}

/** Turn the ug-mlbb "health" answer into ok + reason. */
export function explainUgHealth(h: UgHealthLike | null | undefined): { ok: boolean; reason: HealthReason | null; message: string | null } {
  if (!h) return { ok: false, reason: "ug_not_answering", message: "No answer from the UG service" };
  if (h.orders_ok) return { ok: true, reason: null, message: null };
  const code = String(h.blocker?.code ?? h.auth_error?.code ?? "");
  const message = String(h.blocker?.message ?? h.auth_error?.message ?? code ?? "") || null;
  if (code === "INSUFFICIENT_BALANCE") return { ok: false, reason: "ug_out_of_balance", message };
  if (code === "SUBSCRIPTION_EXPIRED") return { ok: false, reason: "ug_subscription_expired", message };
  if (["UNAUTHORIZED", "INVALID_CREDENTIALS", "FORBIDDEN"].includes(code)) return { ok: false, reason: "ug_bad_credentials", message };
  if (!h.products_ok && !h.auth_ok) return { ok: false, reason: "ug_not_answering", message: message ?? "UG products and balance both failed" };
  return { ok: false, reason: code ? reasonForMessage(code) : "unknown", message };
}

export interface RecentOrderLike {
  package_name?: string | null;
  created_at: string;
  status?: string | null;
  player_id?: string | null;
}

/** Window in which the same pack for the same player needs a "pay again?" confirmation. */
export const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;

/** True when the same pack for the same player was ordered (not cancelled) in the last 10 minutes. */
export function findRecentDuplicate(
  orders: readonly RecentOrderLike[],
  packageName: string,
  playerId: string,
  now: number = Date.now(),
): RecentOrderLike | null {
  const pkg = packageName.trim().toLowerCase();
  const pid = playerId.trim();
  if (!pkg || !pid) return null;
  return (
    orders.find((o) => {
      const t = Date.parse(o.created_at);
      return (
        String(o.package_name ?? "").trim().toLowerCase() === pkg &&
        String(o.player_id ?? "").trim() === pid &&
        !["canceled", "cancelled", "failed", "refunded"].includes(String(o.status ?? "").toLowerCase()) &&
        Number.isFinite(t) && now - t >= 0 && now - t < DUPLICATE_WINDOW_MS
      );
    }) ?? null
  );
}

/** Customer wording for an order status: paid orders waiting for staff say so plainly. */
export function customerStatusLabel(status: string | null | undefined): string {
  switch (String(status ?? "").toLowerCase()) {
    case "pending":
    case "processing":
      return "Paid – waiting for delivery";
    case "completed":
      return "Delivered";
    case "canceled":
    case "cancelled":
      return "Cancelled";
    case "refunded":
      return "Refunded";
    default:
      return String(status ?? "");
  }
}
