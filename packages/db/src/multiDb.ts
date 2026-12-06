export type DatabaseRole =
  | "COMMERCE_PRIMARY"
  | "ANALYTICS_WAREHOUSE"
  | "CACHE_EPHEMERAL"
  | "OFFLINE_DEVICE";

export interface DatabaseTarget {
  role: DatabaseRole;
  engine: string;
  envVar: string;
  purpose: string;
  configured: boolean;
}

export function getMultiDbTopology(): Record<DatabaseRole, DatabaseTarget> {
  return {
    COMMERCE_PRIMARY: {
      role: "COMMERCE_PRIMARY",
      engine: "PostgreSQL (Neon / Prisma)",
      envVar: "DATABASE_URL",
      purpose:
        "Transactional orders, append-only Khata ledger, stock movements, and staff payroll.",
      configured: Boolean(process.env.DATABASE_URL),
    },
    ANALYTICS_WAREHOUSE: {
      role: "ANALYTICS_WAREHOUSE",
      engine: "PostgreSQL Read-Replica / Analytics DB",
      envVar: "ANALYTICS_DATABASE_URL",
      purpose:
        "Read-heavy sales reports, FEFO dead-stock radar, and immutable audit log queries.",
      configured: Boolean(
        process.env.ANALYTICS_DATABASE_URL ?? process.env.DATABASE_URL
      ),
    },
    CACHE_EPHEMERAL: {
      role: "CACHE_EPHEMERAL",
      engine: "Upstash Redis (with Postgres RateLimitBucket fallback)",
      envVar: "UPSTASH_REDIS_REST_URL",
      purpose:
        "API rate limiting, OTP verification throttling, and short-lived session locks.",
      configured: Boolean(process.env.UPSTASH_REDIS_REST_URL),
    },
    OFFLINE_DEVICE: {
      role: "OFFLINE_DEVICE",
      engine: "IndexedDB (dukaan-offline-v1)",
      envVar: "BROWSER_INDEXEDDB",
      purpose:
        "Counter POS held carts, offline sales queue, and Rider POD sync during load-shedding.",
      configured: true,
    },
  };
}
