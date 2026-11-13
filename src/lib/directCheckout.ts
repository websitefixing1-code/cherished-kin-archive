import type { OrderInput } from "@/lib/orderApi";

/**
 * Pure helpers for the QR / direct-payment checkout. Kept free of network calls
 * so the rules can be regression-tested.
 */

/**
 * Number of packages being bought. For game top-ups `order.quantity` holds the
 * unit count inside a package (e.g. 86 diamonds), NOT a purchase multiplier, so
 * the multiplier only ever comes from `product_details.purchase_quantity`.
 */
export function purchaseQuantityOf(order?: Pick<OrderInput, "product_details"> | null): number {
  const raw = Number(order?.product_details?.purchase_quantity);
  if (!Number.isFinite(raw) || raw < 1) return 1;
  return Math.min(100, Math.floor(raw));
}

/** Order details sent with the payment request so the server can link them atomically. */
export function toPaymentOrder(order: OrderInput) {
  return {
    product_category: order.product_category,
    product_name: order.product_name,
    package_name: order.package_name,
    quantity: order.quantity,
    product_details: order.product_details || {},
    coupon_code: order.coupon_code || null,
  };
}

export type PostPaymentAction = "placed" | "await_server" | "failed" | "wait";

/**
 * What the payment page does after polling. A direct payment's order is created
 * server-side by the payment-completion step; the browser only ever waits for
 * that record and never places a wallet (credit) order.
 */
export function decidePostPaymentAction(input: {
  paymentStatus: string | null | undefined;
  orderRecorded: boolean;
}): PostPaymentAction {
  if (input.orderRecorded) return "placed";
  if (input.paymentStatus === "SUCCESS") return "await_server";
  if (input.paymentStatus === "FAILED") return "failed";
  return "wait";
}
