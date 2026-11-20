import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolveMlbbAuto } from "./mlbbMode";

describe("Mobile Legends delivery mode", () => {
  it("is Automatic when the switch is on", () => expect(resolveMlbbAuto({ auto_enabled: true })).toBe(true));
  it("is Manual when the switch is off", () => expect(resolveMlbbAuto({ auto_enabled: false })).toBe(false));
  it("falls back to Automatic when the setting can't be read", () => {
    expect(resolveMlbbAuto(null)).toBe(true);
    expect(resolveMlbbAuto({ auto_enabled: false }, new Error("down"))).toBe(true);
  });
  it("edge copy matches the app copy", () => {
    expect(readFileSync("edge-functions/_shared/mlbbMode.ts", "utf8")).toBe(readFileSync("src/lib/mlbbMode.ts", "utf8"));
  });
});
