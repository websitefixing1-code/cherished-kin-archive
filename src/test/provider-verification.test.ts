import { describe, expect, it } from "vitest";
import { validProviderStatus } from "@/lib/providerVerification";
import { readFileSync } from "node:fs";
describe("authoritative payment verification", () => {
  it("rejects unsuccessful HTTP even with a success payload", () => { expect(validProviderStatus(false, { paymentStatus: 1, amount: 125 })).toBe(false); });
  it("rejects missing and malformed payment status", () => { expect(validProviderStatus(true, {})).toBe(false); expect(validProviderStatus(true, { paymentStatus: "bad" })).toBe(false); });
  it("requires a positive paid amount for provider success", () => { expect(validProviderStatus(true, { paymentStatus: 1 })).toBe(false); expect(validProviderStatus(true, { paymentStatus: 1, amount: 0 })).toBe(false); expect(validProviderStatus(true, { paymentStatus: 1, amount: 125 })).toBe(true); });
  it("accepts pending only as pending and rejects an explicit provider error", () => { expect(validProviderStatus(true, { paymentStatus: 0 })).toBe(true); expect(validProviderStatus(true, { paymentStatus: 1, amount: 125, success: false })).toBe(false); });
  it("deploys the exact tested provider rule", () => { expect(readFileSync("edge-functions/_shared/providerVerification.ts", "utf8")).toBe(readFileSync("src/lib/providerVerification.ts", "utf8")); });
});import { shouldCloseUnissuedQr } from "@/lib/providerVerification";
describe("unissued QR closing", () => {
  const now = Date.parse("2026-11-13T00:00:00Z"), grace = 5 * 60_000;
  it("closes a QR that was never issued once 5 minutes past expiry", () => { expect(shouldCloseUnissuedQr(false, "2026-11-12T23:54:00Z", now, grace)).toBe(true); });
  it("keeps waiting inside the grace window", () => { expect(shouldCloseUnissuedQr(false, "2026-11-12T23:58:00Z", now, grace)).toBe(false); });
  it("never closes a QR the customer actually received", () => { expect(shouldCloseUnissuedQr(true, "2026-11-01T00:00:00Z", now, grace)).toBe(false); });
});
