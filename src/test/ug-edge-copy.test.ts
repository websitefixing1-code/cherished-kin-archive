import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("UG rules shipped to the live top-up service", () => {
  it("edge copy matches the tested rules file", () => {
    const tested = readFileSync("src/lib/ugMlbbFulfillment.ts", "utf8");
    const shipped = readFileSync("edge-functions/ug-mlbb/fulfillment.ts", "utf8");
    expect(shipped).toBe(tested);
  });
});
