import { describe, it, expect } from "vitest";
import { decidePostPaymentAction, purchaseQuantityOf, toPaymentOrder } from "@/lib/directCheckout";
import type { OrderInput } from "@/lib/orderApi";

const mlOrder: OrderInput = {
  order_number: "BG123456",
  product_category: "mobile_legends",
  product_name: "Mobile Legends",
  package_name: "86 Diamonds",
  quantity: 86,
  price: 150,
  product_details: { uid: "12345", zone_id: "1234", purchase_quantity: 1, unit_quantity: 86 },
};

describe("ML price multiplier", () => {
  it("uses purchase_quantity, not the diamond count", () => {
    expect(purchaseQuantityOf(mlOrder)).toBe(1);
  });
  it("defaults to 1 when missing or invalid", () => {
    expect(purchaseQuantityOf({ product_details: {} })).toBe(1);
    expect(purchaseQuantityOf({ product_details: { purchase_quantity: -3 } })).toBe(1);
    expect(purchaseQuantityOf(null)).toBe(1);
  });
  it("caps at 100", () => {
    expect(purchaseQuantityOf({ product_details: { purchase_quantity: 500 } })).toBe(100);
  });
});

describe("payment carries order details", () => {
  it("includes package, player and coupon", () => {
    const o = toPaymentOrder({ ...mlOrder, coupon_code: "SAVE10" });
    expect(o.package_name).toBe("86 Diamonds");
    expect(o.product_details.uid).toBe("12345");
    expect(o.coupon_code).toBe("SAVE10");
  });
});

describe("after direct payment", () => {
  it("successful payment waits for the server order, never a wallet order", () => {
    expect(decidePostPaymentAction({ paymentStatus: "SUCCESS", orderRecorded: false })).toBe("await_server");
  });
  it("duplicate callback / refresh with order recorded is just placed", () => {
    expect(decidePostPaymentAction({ paymentStatus: "SUCCESS", orderRecorded: true })).toBe("placed");
  });
  it("failed payment is failed", () => {
    expect(decidePostPaymentAction({ paymentStatus: "FAILED", orderRecorded: false })).toBe("failed");
  });
  it("pending keeps waiting", () => {
    expect(decidePostPaymentAction({ paymentStatus: "PENDING", orderRecorded: false })).toBe("wait");
  });
});
