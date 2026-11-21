import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { disableMlbbAuto, isMlbbAccountUnavailable, isMlbbAutoEnabled, isMlbbCheckerUnavailable, resolveMlbbAuto, withMlbbPlayerChecks } from "./mlbbMode";

describe("Mobile Legends delivery mode", () => {
  it("is Automatic when the switch is on", () => expect(resolveMlbbAuto({ auto_enabled: true })).toBe(true));
  it("is Manual when the switch is off", () => expect(resolveMlbbAuto({ auto_enabled: false })).toBe(false));
  it("defaults to Manual when the setting is missing or can't be read", () => {
    expect(resolveMlbbAuto(null)).toBe(false);
    expect(resolveMlbbAuto(undefined)).toBe(false);
    expect(resolveMlbbAuto({})).toBe(false);
    expect(resolveMlbbAuto({ auto_enabled: true }, new Error("down"))).toBe(false);
  });
  it("edge copy matches the app copy", () => {
    expect(readFileSync("edge-functions/_shared/mlbbMode.ts", "utf8")).toBe(readFileSync("src/lib/mlbbMode.ts", "utf8"));
  });
});

describe("Mobile Legends backend service fallback", () => {
  it("holds subscription-expired orders for manual completion", () => {
    expect(isMlbbAccountUnavailable({ success: false, error: { code: "SUBSCRIPTION_EXPIRED" } })).toBe(true);
  });
  it("never treats ambiguous delivery or an issued provider order as unsent", () => {
    expect(isMlbbAccountUnavailable({ error: { code: "CONNECTION_ERROR" } })).toBe(false);
    expect(isMlbbAccountUnavailable({ order_id: "ug-123", error: { code: "SUBSCRIPTION_EXPIRED" } })).toBe(false);
    expect(isMlbbAccountUnavailable({ success: true, error: { code: "SUBSCRIPTION_EXPIRED" } })).toBe(false);
  });
  it("bypasses name checks when the subscription or service is unavailable", () => {
    expect(isMlbbCheckerUnavailable(403, "SUBSCRIPTION_EXPIRED")).toBe(true);
    expect(isMlbbCheckerUnavailable(0, "TIMEOUT")).toBe(true);
    expect(isMlbbCheckerUnavailable(503, "HTTP_503")).toBe(true);
  });
  it("still rejects known invalid player IDs rather than pretending they were verified", () => {
    expect(isMlbbCheckerUnavailable(400, "INVALID_UID")).toBe(false);
    expect(isMlbbCheckerUnavailable(200, "PLAYER_NOT_FOUND")).toBe(false);
  });
  it("persists OFF once, audits it, and blocks a stale frontend true from calling the checker", async () => {
    let enabled = true;
    const audit = vi.fn(async (_record: Record<string, unknown>) => ({ error: null }));
    const update = vi.fn((patch: { auto_enabled: boolean; updated_by: unknown }) => {
      expect(patch.auto_enabled).toBe(false);
      expect(patch.updated_by).toBeNull();
      return { eq: (column: string, value: unknown) => {
        expect([column, value]).toEqual(["id", 1]);
        return { eq: (guard: string, expected: unknown) => {
          expect([guard, expected]).toEqual(["auto_enabled", true]);
          return { select: async () => { const changed = enabled; enabled = false; return { data: changed ? [{ id: 1 }] : [], error: null }; } };
        } };
      } };
    });
    const db = { from: (table: string) => table === "activity_logs" ? { insert: audit } : {
      update, select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { auto_enabled: enabled }, error: null }) }) }),
    } };
    await disableMlbbAuto(db, "SUBSCRIPTION_EXPIRED");
    expect(await isMlbbAutoEnabled(db)).toBe(false);
    const provider = vi.fn(async () => "verified");
    expect(await withMlbbPlayerChecks(db, () => "manual", provider)).toBe("manual");
    expect(provider).not.toHaveBeenCalled();
    await disableMlbbAuto(db, "SUBSCRIPTION_EXPIRED");
    expect(audit).toHaveBeenCalledTimes(1);
    expect(audit.mock.calls[0]?.[0]).toMatchObject({ activity_type: "mlbb_mode", metadata: { reason: "SUBSCRIPTION_EXPIRED" } });
  });
});

const modeDb = (data: unknown, error: unknown = null) => ({
  from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data, error }) }) }) }),
});

describe("Mobile Legends player/name API gate", () => {
  it("OFF disables name and UID API checks without claiming verification", async () => {
    const api = vi.fn(async () => ({ verified: true }));
    expect(await withMlbbPlayerChecks(modeDb({ auto_enabled: false }), () => ({ verified: false }), api)).toEqual({ verified: false });
    expect(api).not.toHaveBeenCalled();
  });
  it("ON uses the existing player checker unchanged", async () => {
    const api = vi.fn(async () => ({ verified: true, player_name: "Player" }));
    expect(await withMlbbPlayerChecks(modeDb({ auto_enabled: true }), () => ({ verified: false }), api)).toEqual({ verified: true, player_name: "Player" });
    expect(api).toHaveBeenCalledTimes(1);
  });
  it("missing or unreadable mode makes no player API request", async () => {
    const api = vi.fn(async () => true);
    for (const db of [modeDb(null), modeDb({ auto_enabled: true }, new Error("unavailable")), { from: () => { throw new Error("offline"); } }]) {
      expect(await withMlbbPlayerChecks(db, () => false, api)).toBe(false);
    }
    expect(api).not.toHaveBeenCalled();
  });
});
