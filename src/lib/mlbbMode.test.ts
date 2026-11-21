import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolveMlbbAuto, withMlbbPlayerChecks } from "./mlbbMode";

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
