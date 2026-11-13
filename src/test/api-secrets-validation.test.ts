import { describe, expect, it } from "vitest";
import { resolveManagementToken } from "@/lib/apiSecretsServer";
import { validateSecretBatch } from "@/lib/apiSecretsValidation";

describe("resolveManagementToken", () => {
  it("uses the externally configured Management API token when the legacy variable is unset", () => {
    expect(resolveManagementToken({ EXTERNAL_DB_MANAGEMENT_TOKEN: "external-token" })).toBe("external-token");
  });

  it("prefers the legacy server token when both names are configured", () => {
    expect(resolveManagementToken({
      SUPABASE_ACCESS_TOKEN: "server-token",
      EXTERNAL_DB_MANAGEMENT_TOKEN: "external-token",
    })).toBe("server-token");
  });
});

describe("validateSecretBatch", () => {
  it("accepts a configured secret name and trims its value", () => {
    expect(validateSecretBatch([{ name: "UG_API_KEY", value: "  test-value  " }])).toEqual({
      ok: true,
      payload: [{ name: "UG_API_KEY", value: "test-value" }],
    });
  });

  it("rejects an unapproved secret name", () => {
    expect(validateSecretBatch([{ name: "SUPABASE_SERVICE_ROLE_KEY", value: "not-forwarded" }])).toEqual({
      ok: false,
      error: "Secret name is not allowed: SUPABASE_SERVICE_ROLE_KEY",
    });
  });

  it("rejects duplicate names before returning a write payload", () => {
    expect(validateSecretBatch([
      { name: "UG_API_KEY", value: "first" },
      { name: "UG_API_KEY", value: "second" },
    ])).toEqual({ ok: false, error: "Duplicate secret name: UG_API_KEY" });
  });

  it("rejects malformed entries and empty batches", () => {
    expect(validateSecretBatch([{ name: "UG_API_KEY", value: "   " }]).ok).toBe(false);
    expect(validateSecretBatch([])).toEqual({ ok: false, error: "No secrets provided" });
    expect(validateSecretBatch(null).ok).toBe(false);
  });
});