import type { SeedItem } from "../store/demoSeed";

export interface ParchiMatch {
  rawLine: string;
  item: SeedItem;
  qty: number;
  quantityThousandths: number;
}

export interface ParchiParseResult {
  matched: ParchiMatch[];
  unmatched: string[];
}

const ROMAN_URDU_ALIASES: Record<string, string[]> = {
  rice: ["chawal", "basmati", "rice"],
  sugar: ["cheeni", "chini", "sugar"],
  oil: ["oil", "tel", "pouch"],
  atta: ["atta", "aata", "flour", "chakki"],
  tea: ["chaye", "chai", "patti", "tea"],
  daal: ["daal", "dal", "masoor", "chana", "lentil"],
  milk: ["doodh", "milk"],
  eggs: ["anda", "anday", "eggs"],
  salt: ["namak", "salt"],
  soap: ["sabun", "soap"],
};

function normalize(input: string): string {
  return input.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff\s.]/g, " ").trim();
}

function findBestItem(query: string, catalog: SeedItem[]): SeedItem | null {
  const norm = normalize(query);
  if (!norm) return null;

  for (const item of catalog) {
    if (
      item.name.toLowerCase().includes(norm) ||
      item.nameUr.includes(query.trim()) ||
      item.sku.toLowerCase() === norm
    ) {
      return item;
    }
  }

  const tokens = norm.split(/\s+/);
  for (const token of tokens) {
    if (token.length < 2) continue;
    for (const item of catalog) {
      if (item.name.toLowerCase().includes(token)) {
        return item;
      }
    }
    for (const [key, aliases] of Object.entries(ROMAN_URDU_ALIASES)) {
      if (aliases.some((a) => token.includes(a))) {
        const aliasMatch = catalog.find(
          (i) =>
            i.id.toLowerCase().includes(key) ||
            i.name.toLowerCase().includes(key) ||
            aliases.some((a) => i.name.toLowerCase().includes(a))
        );
        if (aliasMatch) return aliasMatch;
      }
    }
  }

  return null;
}

export function parseParchiText(
  rawText: string,
  catalog: SeedItem[]
): ParchiParseResult {
  const lines = rawText
    .split(/[\n,;]+/)
    .map((l) => l.trim())
    .filter(Boolean);

  const matched: ParchiMatch[] = [];
  const unmatched: string[] = [];

  for (const line of lines) {
    const qtyMatch = line.match(
      /^(\d+(?:\.\d+)?)\s*(kg|kilo|g|gm|gram|l|ltr|litre|pcs|pc|pack|pkt)?\b\s*(.*)$/i
    );

    let qty = 1;
    let quantityThousandths = 1000;
    let itemQuery = line;

    if (qtyMatch) {
      const num = Number(qtyMatch[1]);
      const unit = (qtyMatch[2] ?? "").toLowerCase();
      const rest = (qtyMatch[3] ?? "").trim();
      if (rest) {
        itemQuery = rest;
        if (unit === "g" || unit === "gm" || unit === "gram") {
          quantityThousandths = Math.max(50, Math.round(num));
          qty = Math.max(1, Math.round(num / 1000));
        } else {
          quantityThousandths = Math.max(100, Math.round(num * 1000));
          qty = Math.max(1, Math.round(num));
        }
      }
    }

    const item = findBestItem(itemQuery, catalog);
    if (item) {
      matched.push({ rawLine: line, item, qty, quantityThousandths });
    } else {
      unmatched.push(line);
    }
  }

  return { matched, unmatched };
}

export function getAlternativesForMissingItem(
  missingLine: string,
  catalog: SeedItem[]
): SeedItem[] {
  const norm = normalize(missingLine);
  const scored = catalog
    .filter((i) => i.stockThousandths > 0)
    .map((item) => {
      let score = 0;
      const hay = `${item.name} ${item.category}`.toLowerCase();
      for (const word of norm.split(/\s+/)) {
        if (word.length >= 3 && hay.includes(word)) score += 3;
      }
      if (
        (norm.includes("bar") || norm.includes("soap") || norm.includes("surf") || norm.includes("shampoo")) &&
        (hay.includes("clean") || hay.includes("care") || hay.includes("soap") || hay.includes("home"))
      ) {
        score += 2;
      }
      if (item.isFavorite) score += 1;
      return { item, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 6).map((s) => s.item);
}

export interface RashanBundleLine {
  item: SeedItem;
  qty: number;
  subtotalPaisa: number;
}

export function buildRashanBundle(
  budgetPaisa: number,
  catalog: SeedItem[]
): { items: RashanBundleLine[]; totalPaisa: number } {
  const prioritized = [...catalog].sort((a, b) => {
    if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
    return a.unitPricePaisa - b.unitPricePaisa;
  });

  const counts = new Map<string, number>();
  let totalPaisa = 0;

  // Pass 1: add 1 of each essential within budget
  for (const item of prioritized) {
    if (totalPaisa + item.unitPricePaisa <= budgetPaisa) {
      counts.set(item.id, (counts.get(item.id) ?? 0) + 1);
      totalPaisa += item.unitPricePaisa;
    }
  }

  // Pass 2: top up staples (favorites) up to 3 units each while budget allows
  let added = true;
  while (added) {
    added = false;
    for (const item of prioritized) {
      const current = counts.get(item.id) ?? 0;
      if (
        item.isFavorite &&
        current < 3 &&
        totalPaisa + item.unitPricePaisa <= budgetPaisa
      ) {
        counts.set(item.id, current + 1);
        totalPaisa += item.unitPricePaisa;
        added = true;
      }
    }
  }

  const items: RashanBundleLine[] = [];
  for (const item of prioritized) {
    const qty = counts.get(item.id) ?? 0;
    if (qty > 0) {
      items.push({
        item,
        qty,
        subtotalPaisa: qty * item.unitPricePaisa,
      });
    }
  }

  return { items, totalPaisa };
}
