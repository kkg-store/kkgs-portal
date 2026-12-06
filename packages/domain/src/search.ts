/**
 * Normalize English, Roman Urdu, and Urdu search queries.
 */
export function normalizeSearchText(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "") // strip Arabic/Urdu diacritics
    .replace(/\u064A/g, "\u06CC") // normalize Yeh
    .replace(/\u0643/g, "\u06A9") // normalize Kaf
    .replace(/\s+/g, " ");
}
