import { describe, expect, it } from "vitest";
import { validateNewPassword } from "@/lib/passwordReset";

describe("validateNewPassword", () => {
  it("requires at least 8 characters", () => {
    expect(validateNewPassword("short7!", "short7!")).toBe("Choose a password with at least 8 characters.");
  });

  it("requires matching values", () => {
    expect(validateNewPassword("strongpass1", "strongpass2")).toBe("Passwords don't match.");
  });

  it("accepts a matching password with at least 8 characters", () => {
    expect(validateNewPassword("strongpass1", "strongpass1")).toBeNull();
  });
});