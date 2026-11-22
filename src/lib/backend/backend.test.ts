import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createTtlCache } from "./cache";
import { percentile, summarizeMetrics } from "./metrics";

describe("ttl cache", () => {
  it("expires entries after their time", () => {
    let t = 0; const c = createTtlCache<number>(1000, 10, () => t);
    c.set("a", 1); t = 999; expect(c.get("a")).toBe(1); t = 1000; expect(c.get("a")).toBeUndefined();
  });
  it("loads once for concurrent callers", async () => {
    const c = createTtlCache<number>(1000); let calls = 0;
    const load = async () => { calls++; return 7; };
    await Promise.all([c.getOrLoad("k", load), c.getOrLoad("k", load)]);
    expect(calls).toBe(1);
  });
  it("caps entries", () => { const c = createTtlCache<number>(1000, 2); c.set("a", 1); c.set("b", 2); c.set("c", 3); expect(c.size()).toBe(2); expect(c.get("a")).toBeUndefined(); });
  it("edge copy is identical", () => {
    expect(readFileSync("edge-functions/_shared/cache.ts", "utf8")).toBe(readFileSync("src/lib/backend/cache.ts", "utf8"));
  });
});

describe("metrics", () => {
  it("computes percentiles", () => { expect(percentile([10, 20, 30, 40], 50)).toBe(20); expect(percentile([10, 20, 30, 40], 95)).toBe(40); });
  it("summarises uptime and latest state", () => {
    const s = summarizeMetrics([
      { target: "x", ok: true, duration_ms: 100, created_at: "2026-01-01T00:00" },
      { target: "x", ok: false, duration_ms: 300, created_at: "2026-01-01T00:10" },
    ]);
    expect(s[0]).toMatchObject({ target: "x", checks: 2, uptime: 50, lastOk: false });
  });
});
