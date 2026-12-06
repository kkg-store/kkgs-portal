import type { ActorContext } from "@dukaan/contracts";

export {
  getMultiDbTopology,
  type DatabaseRole,
  type DatabaseTarget,
} from "./multiDb";

export interface ScopedDbContext {
  shopId: string;
  actor: ActorContext;
}

/**
 * Canonical scoped database accessor.
 * Every tenant query must pass through createScopedDb({ shopId, actor }).
 */
export function createScopedDb(ctx: ScopedDbContext) {
  if (!ctx.shopId || ctx.shopId !== ctx.actor.shopId) {
    throw new Error("ScopedDb: actor.shopId mismatch");
  }
  return {
    shopId: ctx.shopId,
    actor: ctx.actor,
  };
}
