import { createHash } from "node:crypto";

/**
 * Canonical deterministic JSON serializer for append-only hash chains.
 */
export function canonicalSerialize(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((v) => canonicalSerialize(v)).join(",")}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${entries
    .map(([k, v]) => `${JSON.stringify(k)}:${canonicalSerialize(v)}`)
    .join(",")}}`;
}

export function computeChainHash(
  prevHash: string,
  payload: Record<string, unknown>
): string {
  const canonical = canonicalSerialize(payload);
  return createHash("sha256").update(`${prevHash}|${canonical}`).digest("hex");
}
