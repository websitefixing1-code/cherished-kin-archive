import { describe, expect, it } from "vitest";
import { validProviderStatus } from "@/lib/providerVerification";
import { readFileSync } from "node:fs";
describe("authoritative payment verification", () => {
  it("rejects unsuccessful HTTP even with a success payload", () => { expect(validProviderStatus(false, { paymentStatus: 1, amount: 125 })).toBe(false); });
  it("rejects missing and malformed payment status", () => { expect(validProviderStatus(true, {})).toBe(false); expect(validProviderStatus(true, { paymentStatus: "bad" })).toBe(false); });
  it("requires a positive paid amount for provider success", () => { expect(validProviderStatus(true, { paymentStatus: 1 })).toBe(false); expect(validProviderStatus(true, { paymentStatus: 1, amount: 0 })).toBe(false); expect(validProviderStatus(true, { paymentStatus: 1, amount: 125 })).toBe(true); });
  it("accepts pending only as pending and rejects an explicit provider error", () => { expect(validProviderStatus(true, { paymentStatus: 0 })).toBe(true); expect(validProviderStatus(true, { paymentStatus: 1, amount: 125, success: false })).toBe(false); });
  it("deploys the exact tested provider rule", () => { expect(readFileSync("edge-functions/_shared/providerVerification.ts", "utf8")).toBe(readFileSync("src/lib/providerVerification.ts", "utf8")); });
});