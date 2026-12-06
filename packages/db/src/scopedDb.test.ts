import { describe, expect, it } from "vitest";
import { createScopedDb } from "./index.js";

describe("createScopedDb tenancy isolation", () => {
  it("allows matching shopId and actor.shopId", () => {
    const db = createScopedDb({
      shopId: "shop-1",
      actor: {
        userId: "u-1",
        shopId: "shop-1",
        role: "OWNER",
        capabilities: [],
      },
    });
    expect(db.shopId).toBe("shop-1");
  });

  it("rejects cross-shop access when shopId !== actor.shopId", () => {
    expect(() =>
      createScopedDb({
        shopId: "shop-2",
        actor: {
          userId: "u-1",
          shopId: "shop-1",
          role: "OWNER",
          capabilities: [],
        },
      })
    ).toThrow(/mismatch/);
  });
});
