import { describe, expect, it } from "vitest";
import { classifyTopupResponse, decideOutcome, resolveUgProducts } from "@/lib/ugMlbbFulfillment";

const auto = (name: string, pid?: string, qty?: number) => {
  const r = resolveUgProducts(name, pid, qty);
  return r.kind === "auto" ? r.items : r.kind;
};

describe("store pack → UG product mapping", () => {
  it.each([
    ["55 Diamonds", "MLBB-55", ["MLBB-55"]],
    ["86 Diamonds", "MLBB-86", ["MLBB-86"]],
    ["165 Diamonds", "MLBB-165", ["MLBB-165"]],
    ["172 Diamonds", "MLBB-172", ["MLBB-172"]],
    ["257 Diamonds", "MLBB-257", ["MLBB-257"]],
    ["275 Diamonds", "MLBB-275", ["MLBB-275"]],
    ["565 Diamonds", "ml_d7", ["MLBB_565"]],
    ["706 Diamonds", "MLBB-706", ["MLBB-706"]],
    ["2195 Diamonds", "ml_d13", ["MLBB-2195"]],
    ["3688 Diamonds", "ml_d14", ["MLBB-3688"]],
    ["5532 Diamonds", "ml_d15", ["MLBB-5532"]],
    ["9288 Diamonds", "ml_d16", ["MLBB-9288"]],
    ["Weekly Pass", "MLBB-02", ["MLBB-02"]],
    ["WEEKLY ELITE PACKAGE", "ml-600", ["MLBB-01"]],
    ["Epic Monthly Package", "ml-svp", ["MLBB-03"]],
  ])("%s goes to UG as one order", (name, pid, items) => {
    expect(auto(name, pid)).toEqual(items);
  });

  it.each([
    ["343 Diamonds", "ml-343", ["MLBB-257", "MLBB-86"]],
    ["429 Diamonds", "ml_d8", ["MLBB-257", "MLBB-172"]],
    ["514 Diamonds", "MLBB-514", ["MLBB-257", "MLBB-257"]],
    ["1050 Diamonds", "ml_d11", ["MLBB-706", "MLBB-257", "MLBB-86"]],
    ["1412 Diamonds", "ml_d12", ["MLBB-706", "MLBB-706"]],
    ["3 Weekly Pass", "MLBB-3WP", ["MLBB-02", "MLBB-02", "MLBB-02"]],
    ["3 Weekly Pass", "pkg_mobile_legends_1792127434033", ["MLBB-02", "MLBB-02", "MLBB-02"]],
  ])("%s is split into several UG orders", (name, pid, items) => {
    expect(auto(name, pid)).toEqual(items);
  });

  it("165 Diamonds maps by name even though its stored diamond count was 420", () => {
    expect(auto("165 Diamonds", "ml_d3", 420)).toEqual(["MLBB-165"]);
  });

  it("High-Value pass stays manual (no UG product)", () => {
    expect(auto("High-Value pass", "pkg_mobile_legends_1790857398095")).toBe("manual");
    expect(auto("High-Value pass", "MLBB-04")).toBe("manual");
  });

  it("Twilight Pass stays manual", () => {
    expect(auto("Twilight Pass", "ml_s2")).toBe("manual");
  });

  it("an unknown provider id is not sent to UG", () => {
    expect(auto("Mystery Pack", "MLBB-999")).toBe("manual");
  });
});

describe("UG top-up reply handling", () => {
  it("success with status completed means delivered", () => {
    expect(classifyTopupResponse(200, { success: true, status: "completed", order_id: "UGAPI-1" }).state).toBe("completed");
  });
  it("success but still processing is not delivered yet", () => {
    expect(classifyTopupResponse(200, { success: true, status: "processing", order_id: "UGAPI-1" }).state).toBe("accepted");
  });
  it("INSUFFICIENT_BALANCE is a definite failure", () => {
    expect(classifyTopupResponse(402, { success: false, error: { code: "INSUFFICIENT_BALANCE" } }).state).toBe("failed");
  });
  it("RATE_LIMITED can be retried", () => {
    expect(classifyTopupResponse(429, { success: false, error: { code: "RATE_LIMITED" } }).state).toBe("retryable");
  });
  it("a timeout is uncertain and never resent", () => {
    expect(classifyTopupResponse(0, { success: false, error: { code: "CONNECTION_ERROR" } }).state).toBe("uncertain");
    expect(classifyTopupResponse(502, {}).state).toBe("uncertain");
  });
});

describe("order outcome", () => {
  it("completes only when every item is delivered", () => {
    expect(decideOutcome([{ state: "completed" }], 1)).toBe("completed");
    expect(decideOutcome([{ state: "completed" }, { state: "accepted" }], 2)).toBe("processing");
  });
  it("refunds when the first item is rejected and nothing was placed", () => {
    expect(decideOutcome([{ state: "failed" }], 1)).toBe("refund");
  });
  it("partial delivery is flagged, not refunded", () => {
    expect(decideOutcome([{ state: "completed" }, { state: "failed" }], 2)).toBe("review");
  });
  it("an unknown result is flagged, not refunded or resent", () => {
    expect(decideOutcome([{ state: "uncertain" }], 1)).toBe("review");
  });
  it("a temporary refusal with nothing placed is retried", () => {
    expect(decideOutcome([{ state: "retryable" }], 1)).toBe("retry");
  });
});
