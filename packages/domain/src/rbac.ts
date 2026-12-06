import type { ActorContext, Role } from "@dukaan/contracts";

export type Capability =
  | "shop:manage"
  | "staff:manage"
  | "catalog:read"
  | "catalog:write"
  | "inventory:read"
  | "inventory:adjust"
  | "pos:sell"
  | "pos:discount"
  | "pos:void"
  | "khata:read"
  | "khata:write"
  | "khata:reverse"
  | "orders:read"
  | "orders:pack"
  | "orders:deliver"
  | "reports:read"
  | "settings:write"
  | "admin:platform";

export const ROLE_CAPABILITIES: Record<Role, Capability[]> = {
  SUPER_ADMIN: [
    "shop:manage",
    "staff:manage",
    "catalog:read",
    "catalog:write",
    "inventory:read",
    "inventory:adjust",
    "pos:sell",
    "pos:discount",
    "pos:void",
    "khata:read",
    "khata:write",
    "khata:reverse",
    "orders:read",
    "orders:pack",
    "orders:deliver",
    "reports:read",
    "settings:write",
    "admin:platform",
  ],
  OWNER: [
    "shop:manage",
    "staff:manage",
    "catalog:read",
    "catalog:write",
    "inventory:read",
    "inventory:adjust",
    "pos:sell",
    "pos:discount",
    "pos:void",
    "khata:read",
    "khata:write",
    "khata:reverse",
    "orders:read",
    "orders:pack",
    "orders:deliver",
    "reports:read",
    "settings:write",
  ],
  MANAGER: [
    "staff:manage",
    "catalog:read",
    "catalog:write",
    "inventory:read",
    "inventory:adjust",
    "pos:sell",
    "pos:discount",
    "pos:void",
    "khata:read",
    "khata:write",
    "orders:read",
    "orders:pack",
    "reports:read",
  ],
  CASHIER: [
    "catalog:read",
    "inventory:read",
    "pos:sell",
    "khata:read",
    "khata:write",
    "orders:read",
  ],
  PACKER: ["catalog:read", "inventory:read", "orders:read", "orders:pack"],
  RIDER: ["orders:read", "orders:deliver"],
  ACCOUNTANT: ["catalog:read", "inventory:read", "khata:read", "reports:read"],
  CUSTOMER: ["catalog:read", "orders:read", "khata:read"],
};

export function hasCapability(actor: ActorContext, cap: Capability): boolean {
  if (actor.capabilities.includes(cap)) return true;
  return ROLE_CAPABILITIES[actor.role]?.includes(cap) ?? false;
}

export function assertCapability(actor: ActorContext, cap: Capability): void {
  if (!hasCapability(actor, cap)) {
    throw new Error(`FORBIDDEN: missing capability ${cap}`);
  }
}

export function getDefaultRouteForRole(role: Role): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "/admin";
    case "OWNER":
    case "MANAGER":
    case "ACCOUNTANT":
      return "/app";
    case "CASHIER":
      return "/counter";
    case "PACKER":
      return "/pack";
    case "RIDER":
      return "/rider";
    case "CUSTOMER":
      return "/me";
  }
}
