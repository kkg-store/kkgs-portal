import { describe, expect, it } from "vitest";
import type { ActorContext } from "@dukaan/contracts";
import { computeChainHash } from "./hashChain.js";
import { assertCapability, getDefaultRouteForRole, hasCapability } from "./rbac.js";

describe("hashChain & rbac", () => {
  it("computes deterministic chain hashes regardless of key order", () => {
    const h1 = computeChainHash("GENESIS", { a: 1, b: "x" });
    const h2 = computeChainHash("GENESIS", { b: "x", a: 1 });
    expect(h1).toBe(h2);
    expect(h1).toHaveLength(64);
  });

  it("enforces role capabilities and default routes", () => {
    const cashier: ActorContext = {
      userId: "u1",
      shopId: "s1",
      role: "CASHIER",
      capabilities: [],
    };
    expect(hasCapability(cashier, "pos:sell")).toBe(true);
    expect(hasCapability(cashier, "khata:reverse")).toBe(false);
    expect(() => assertCapability(cashier, "khata:reverse")).toThrow(/FORBIDDEN/);
    expect(getDefaultRouteForRole("CASHIER")).toBe("/counter");
    expect(getDefaultRouteForRole("OWNER")).toBe("/app");
    expect(getDefaultRouteForRole("RIDER")).toBe("/rider");
  });
});
