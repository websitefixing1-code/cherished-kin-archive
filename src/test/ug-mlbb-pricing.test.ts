import { describe, expect, it } from "vitest";
import { expandForPurchaseQuantity, ugCatalogIdForPackage } from "@/lib/ugMlbbFulfillment";

describe("store pack → UG pricing row", () => {
  it.each([
    ["55 Diamonds", 55, "MLBB-55"],
    ["165 Diamonds", 420, "MLBB-165"],
    ["565 Diamonds", 565, "MLBB_565"],
    ["343 Diamonds", 343, "MLBB-343"],
    ["1050 Diamonds", 1050, "MLBB-1050"],
    ["3 Weekly Pass", 0, "MLBB-3WP"],
    ["Weekly Pass", 0, "MLBB-02"],
    ["WEEKLY ELITE PACKAGE", 0, "MLBB-01"],
    ["Epic Monthly Package", 0, "MLBB-03"],
  ])("%s takes its price from %s", (name, qty, id) => {
    expect(ugCatalogIdForPackage(name, qty)).toBe(id);
  });

  it("manual packs are never repriced from UG", () => {
    expect(ugCatalogIdForPackage("High-Value pass", 0)).toBeNull();
    expect(ugCatalogIdForPackage("Twilight Pass", 0)).toBeNull();
  });
});

describe("buying the same pack several times", () => {
  it("sends one UG order per pack bought", () => {
    expect(expandForPurchaseQuantity(["MLBB-257", "MLBB-86"], 2)).toEqual(["MLBB-257", "MLBB-86", "MLBB-257", "MLBB-86"]);
  });
  it("refuses more than 10 UG orders", () => {
    expect(expandForPurchaseQuantity(["MLBB-706", "MLBB-257", "MLBB-86"], 4)).toBeNull();
  });
});
