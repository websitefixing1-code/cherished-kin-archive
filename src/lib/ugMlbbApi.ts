import { supabase } from "@/integrations/supabase/client";

export type UGStatus = "awaiting_payment" | "pending" | "processing" | "completed" | "failed" | "refunded" | "cancelled";
export type PricingMode = "percent" | "fixed" | "custom" | "cost";

export interface UGPublicProduct { product_id: string; name: string; diamonds: number; currency: string; price: number; }
export interface UGOrder {
  id: string; order_number: string; user_id: string; product_id: string; product_name: string; diamonds: number;
  uid: string; zone_id: string; player_name: string | null; reseller_reference: string; idempotency_key: string;
  ug_order_id: string | null; provider_reference: string | null; cost_price: number; sell_price: number; profit: number;
  amount_charged: number | null; pricing_mode: PricingMode; markup_percent: number | null; markup_fixed: number | null;
  currency: string; status: UGStatus; customer_refunded: boolean; manual_resolved?: boolean; error_code: string | null; error_message: string | null;
  attempts: number; last_response: unknown; timeline: { at: string; status: string; note: string }[];
  coupon_id: string | null; coupon_code: string | null; coupon_discount: number; final_price: number | null;
  payment_method: "wallet" | "direct"; payment_order_id: string | null; payment_reference: string | null; payment_fee: number | null; paid_at: string | null;
  created_at: string; updated_at: string; completed_at: string | null; failed_at: string | null; refunded_at: string | null;
}
export interface UGAdminProduct {
  product_id: string; name: string; diamonds: number; cost_price: number; currency: string; provider_status: string;
  enabled: boolean; pricing_mode: PricingMode | null; markup_percent: number | null; markup_fixed: number | null;
  custom_price: number | null; effective_mode: PricingMode; effective_markup_percent: number; effective_markup_fixed: number;
  sell_price: number; profit: number; profit_percent: number; last_seen_at: string;
}
export interface UGSettings { default_mode: PricingMode; default_markup_percent: number; default_markup_fixed: number; products_synced_at: string | null; }

// Tables are not in generated types; use an untyped handle
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const ugDb = supabase as any;

export async function callUG<T = any>(action: string, extra: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await supabase.functions.invoke("ug-mlbb", { body: { action, ...extra } });
  if (error) {
    // Pull JSON error body when available
    const ctx = (error as { context?: Response }).context;
    if (ctx && typeof ctx.json === "function") {
      try { const b = await ctx.json(); if (b?.error) throw new Error(typeof b.error === "string" ? b.error : b.error.message); } catch (e) { if (e instanceof Error && e.message) throw e; }
    }
    throw new Error(error.message);
  }
  return data as T;
}

export function newIdempotencyKey() {
  return "mlbb_" + crypto.randomUUID().replace(/-/g, "");
}

export function computePrice(cost: number, mode: PricingMode, pct: number, fixed: number, custom: number | null, globalPct: number) {
  const r = (n: number) => Math.round(n * 100) / 100;
  switch (mode) {
    case "percent": return r(cost * (1 + pct / 100));
    case "fixed": return r(cost + fixed);
    case "custom": return r(custom ?? cost * (1 + globalPct / 100));
    default: return r(cost);
  }
}

export const money = (n: number | null | undefined, cur = "NPR") =>
  `${cur === "NPR" ? "Rs" : cur} ${Number(n ?? 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

export const validMoney = (s: string) => /^\d{1,7}(\.\d{1,2})?$/.test(s.trim());

export interface UGCoupon {
  id: string; code: string; description: string | null; discount_type: "percent" | "fixed"; discount_value: number;
  min_order: number; max_discount: number | null; usage_limit: number | null; per_user_limit: number | null;
  starts_at: string | null; expires_at: string | null; active: boolean; product_ids: string[] | null; allow_loss: boolean;
  created_at: string; used_count?: number; discount_total?: number; remaining?: number | null;
}
/** What the customer actually pays (after coupon). */
export const paidOf = (o: Pick<UGOrder, "final_price" | "sell_price">) => Number(o.final_price ?? o.sell_price);
