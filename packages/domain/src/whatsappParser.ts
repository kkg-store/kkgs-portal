import { normalizeSearchText } from "./search";

export interface ParsedOrderLine {
  rawLine: string;
  query: string;
  qtyThousandths: number;
  unitHint: string;
  confidence: "HIGH" | "CHECK" | "NOT_FOUND";
  matchedItemId?: string;
  matchedItemName?: string;
}

export interface CatalogCandidate {
  id: string;
  name: string;
  nameUr?: string | null;
  aliases?: string[];
  baseUnit: string;
}

const UNIT_MULTIPLIER: Record<string, { unit: string; factor: number }> = {
  kg: { unit: "kg", factor: 1000 },
  kilo: { unit: "kg", factor: 1000 },
  g: { unit: "kg", factor: 1 },
  gm: { unit: "kg", factor: 1 },
  gram: { unit: "kg", factor: 1 },
  pao: { unit: "kg", factor: 250 },
  liter: { unit: "L", factor: 1000 },
  litre: { unit: "L", factor: 1000 },
  l: { unit: "L", factor: 1000 },
  pcs: { unit: "pcs", factor: 1000 },
  pc: { unit: "pcs", factor: 1000 },
  pack: { unit: "pcs", factor: 1000 },
  bag: { unit: "pcs", factor: 1000 },
  bottle: { unit: "pcs", factor: 1000 },
  dozen: { unit: "pcs", factor: 12000 },
  darjan: { unit: "pcs", factor: 12000 },
};

const QTY_LINE_RE =
  /^(\d+(?:\.\d+)?)\s*(kg|kilo|gm|gram|g|pao|liter|litre|l|pcs|pc|pack|bag|bottle|dozen|darjan)?\s+(.+)$/i;

function parseDecimalToThousandths(raw: string, factor: number): number {
  const parts = raw.split(".");
  const whole = Number.parseInt(parts[0] || "0", 10);
  const fracStr = (parts[1] || "").padEnd(3, "0").slice(0, 3);
  const frac = Number.parseInt(fracStr || "0", 10);
  const baseThousandths = whole * 1000 + frac;
  return Math.max(1, Math.round((baseThousandths * factor) / 1000));
}

export function parseWhatsappOrderMessage(
  message: string,
  catalog: CatalogCandidate[]
): ParsedOrderLine[] {
  const lines = message
    .split(/\r?\n|,/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  return lines.map((rawLine) => {
    const match = rawLine.match(QTY_LINE_RE);
    let qtyThousandths = 1000;
    let unitHint = "pcs";
    let query = rawLine;

    if (match) {
      const numRaw = match[1]!;
      const unitRaw = (match[2] || "").toLowerCase();
      query = match[3]!.trim();
      const unitCfg = UNIT_MULTIPLIER[unitRaw];
      if (unitCfg) {
        qtyThousandths = parseDecimalToThousandths(numRaw, unitCfg.factor);
        unitHint = unitCfg.unit;
      } else {
        qtyThousandths = parseDecimalToThousandths(numRaw, 1000);
      }
    }

    const normQuery = normalizeSearchText(query);
    let bestMatch: CatalogCandidate | undefined;
    let confidence: ParsedOrderLine["confidence"] = "NOT_FOUND";

    for (const item of catalog) {
      const candidates = [item.name, item.nameUr ?? "", ...(item.aliases ?? [])]
        .map((s) => normalizeSearchText(s))
        .filter(Boolean);

      if (candidates.some((c) => c === normQuery)) {
        bestMatch = item;
        confidence = "HIGH";
        break;
      }
      if (
        !bestMatch &&
        candidates.some((c) => c.includes(normQuery) || normQuery.includes(c))
      ) {
        bestMatch = item;
        confidence = "CHECK";
      }
    }

    return {
      rawLine,
      query,
      qtyThousandths,
      unitHint: bestMatch?.baseUnit ?? unitHint,
      confidence,
      matchedItemId: bestMatch?.id,
      matchedItemName: bestMatch?.name,
    };
  });
}
