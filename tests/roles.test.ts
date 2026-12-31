import { describe, expect, it } from "vitest";

import { assertRole, canAdmin, canMutate } from "../server/auth/roles";

describe("role enforcement", () => {
  it("lets editors mutate and blocks viewers", () => {
    expect(canMutate("EDITOR")).toBe(true);
    expect(canMutate("VIEWER")).toBe(false);
    expect(canAdmin("ADMIN")).toBe(true);
  });

  it("throws 403 when a viewer tries to approve", () => {
    expect(() => assertRole("VIEWER", "EDITOR")).toThrow(/Forbidden/);
    try {
      assertRole("VIEWER", "EDITOR");
    } catch (error) {
      expect((error as { status: number }).status).toBe(403);
    }
  });
});
