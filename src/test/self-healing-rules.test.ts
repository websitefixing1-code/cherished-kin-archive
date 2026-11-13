import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  canMarkPaid, classifyError, duplicateReferences, isAmountMismatch, isOrderBurst, needsReconcile,
  nextRetryDelayMin, shouldEscalate, shouldPauseQr, successRate,
} from "@/lib/selfHealingRules";

const now = Date.parse("2026-11-06T10:00:00Z");
const ago = (min: number) => now - min * 60_000;

describe("self-healing rules", () => {
  it("only provider SUCCESS can mark a payment paid", () => {
    expect(canMarkPaid("SUCCESS")).toBe(true);
    expect(canMarkPaid("PENDING")).toBe(false);
    expect(canMarkPaid("SCANNED")).toBe(false);
    expect(canMarkPaid(null)).toBe(false);
  });
  it("retries 4 times at 2, 4, 8, 16 minutes then escalates", () => {
    expect([0, 1, 2, 3].map(nextRetryDelayMin)).toEqual([2, 4, 8, 16]);
    expect(nextRetryDelayMin(4)).toBeNull();
  });
  it("classifies temporary vs permanent errors", () => {
    expect(classifyError("gateway_timeout")).toBe("temporary");
    expect(classifyError("Not enough wallet balance. Required approx: 24.50")).toBe("permanent");
    expect(classifyError("something odd")).toBe("unknown");
  });
  it("escalates permanent, exhausted or recurring problems", () => {
    expect(shouldEscalate({ errorClass: "permanent", attempts: 0, occurrencesLastHour: 1 })).toBe(true);
    expect(shouldEscalate({ errorClass: "temporary", attempts: 4, occurrencesLastHour: 1 })).toBe(true);
    expect(shouldEscalate({ errorClass: "temporary", attempts: 1, occurrencesLastHour: 3 })).toBe(true);
    expect(shouldEscalate({ errorClass: "temporary", attempts: 1, occurrencesLastHour: 1 })).toBe(false);
  });
  it("pauses QR Pay after 3 failures in 10 minutes or an empty fee balance", () => {
    const f = (m: number) => ({ ok: false, at: ago(m) });
    expect(shouldPauseQr([f(1), f(2), f(3)], now).pause).toBe(true);
    expect(shouldPauseQr([f(1), f(2), f(15)], now).pause).toBe(false);
    expect(shouldPauseQr([f(3), f(2), { ok: true, at: ago(1) }], now).pause).toBe(false);
    expect(shouldPauseQr([{ ok: false, at: ago(1), reason: "merchant_balance_low" }], now)).toEqual({ pause: true, reason: "merchant_balance_low" });
  });
  it("reconciles pending QR payments older than 3 minutes and younger than a day", () => {
    expect(needsReconcile("PENDING", ago(5), now)).toBe(true);
    expect(needsReconcile("PENDING", ago(1), now)).toBe(false);
    expect(needsReconcile("SUCCESS", ago(5), now)).toBe(false);
    expect(needsReconcile("SCANNED", ago(60 * 25), now)).toBe(false);
  });
  it("flags suspicious activity", () => {
    expect(isAmountMismatch(124, 125)).toBe(true);
    expect(isAmountMismatch(125, 125)).toBe(false);
    expect(isOrderBurst([1, 2, 3, 4, 5, 6].map(ago), now)).toBe(true);
    expect(isOrderBurst([1, 2, 3, 4, 5].map(ago), now)).toBe(false);
    expect(duplicateReferences(["a", "b", "a", null])).toEqual(["a"]);
  });
  it("computes success rate", () => {
    expect(successRate(9, 10)).toBe(90);
    expect(successRate(0, 0)).toBeNull();
  });
  it("edge copy is byte-identical", () => {
    expect(readFileSync("edge-functions/payment-healer/rules.ts", "utf8")).toBe(readFileSync("src/lib/selfHealingRules.ts", "utf8"));
  });
});
