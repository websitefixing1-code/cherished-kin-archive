import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { customerStatusLabel, explainUgHealth, findRecentDuplicate, reasonForMessage } from "@/lib/paymentHealthRules";

describe("payment health rules", () => {
  it("empty Ez2Topup fee balance is named clearly", () => {
    expect(reasonForMessage("Not enough wallet balance")).toBe("merchant_balance_low");
  });
  it("gateway timeouts are recognised", () => {
    expect(reasonForMessage("Request failed after 40000ms (2 attempts): signal timed out")).toBe("gateway_timeout");
  });
  it("UG out of balance is explained", () => {
    expect(explainUgHealth({ orders_ok: false, products_ok: true, auth_ok: true, blocker: { code: "INSUFFICIENT_BALANCE" } }).reason).toBe("ug_out_of_balance");
  });
  it("UG wrong key is explained", () => {
    expect(explainUgHealth({ orders_ok: false, products_ok: true, auth_ok: false, auth_error: { code: "UNAUTHORIZED" } }).reason).toBe("ug_bad_credentials");
  });
  it("same pack + same player within 10 minutes is a duplicate", () => {
    const now = Date.parse("2026-11-04T06:00:00Z");
    const orders = [{ package_name: "240 Diamonds", player_id: "123", status: "pending", created_at: "2026-11-04T05:52:00Z" }];
    expect(findRecentDuplicate(orders, "240 Diamonds", "123", now)).not.toBeNull();
  });
  it("after 10 minutes it is not a duplicate", () => {
    const now = Date.parse("2026-11-04T06:00:00Z");
    const orders = [{ package_name: "240 Diamonds", player_id: "123", status: "pending", created_at: "2026-11-04T05:49:00Z" }];
    expect(findRecentDuplicate(orders, "240 Diamonds", "123", now)).toBeNull();
  });
  it("cancelled orders don't count as duplicates", () => {
    const now = Date.parse("2026-11-04T06:00:00Z");
    const orders = [{ package_name: "240 Diamonds", player_id: "123", status: "cancelled", created_at: "2026-11-04T05:58:00Z" }];
    expect(findRecentDuplicate(orders, "240 Diamonds", "123", now)).toBeNull();
  });
  it("paid pending orders say 'Paid – waiting for delivery'", () => {
    expect(customerStatusLabel("pending")).toBe("Paid – waiting for delivery");
  });
  it("edge copy matches the tested rules file", () => {
    expect(readFileSync("edge-functions/payment-health/rules.ts", "utf8")).toBe(readFileSync("src/lib/paymentHealthRules.ts", "utf8"));
  });
});
