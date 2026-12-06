import { PAYMENT_METHOD_META, type PaymentMethodType } from "@dukaan/contracts";
import { formatPkr, paisa } from "@dukaan/domain";

export interface MobileCatalogItem {
  id: string;
  name: string;
  nameUr: string;
  category: string;
  unitPricePaisa: number;
  unit: string;
}

export const MOBILE_CATALOG: MobileCatalogItem[] = [
  { id: "rice", name: "Super Kernel Basmati Rice", nameUr: "باسمتی چاول", category: "Grains", unitPricePaisa: 34000, unit: "kg" },
  { id: "sugar", name: "Refined White Sugar", nameUr: "سفید چینی", category: "Grains", unitPricePaisa: 15500, unit: "kg" },
  { id: "oil", name: "Cooking Oil Pouch 1L", nameUr: "کوکنگ آئل", category: "Oils", unitPricePaisa: 52000, unit: "pcs" },
  { id: "atta", name: "Chakki Atta 10kg Bag", nameUr: "چکی آٹا", category: "Grains", unitPricePaisa: 145000, unit: "bag" },
  { id: "tea", name: "Tapal Danedar Tea 450g", nameUr: "چائے پتی", category: "Beverages", unitPricePaisa: 69000, unit: "pkt" },
  { id: "soap", name: "Lifebuoy Total Soap", nameUr: "لائف بوائے صابن", category: "Personal Care", unitPricePaisa: 13500, unit: "pcs" },
  { id: "surf", name: "Brite Maximum Power 500g", nameUr: "برائٹ سرف", category: "Cleaning", unitPricePaisa: 28000, unit: "pkt" },
];

export const PAYMENT_METHODS = Object.keys(PAYMENT_METHOD_META) as PaymentMethodType[];

export function formatMobilePkr(amountPaisa: number): string {
  return formatPkr(paisa(amountPaisa));
}

export function parseMobileParchi(raw: string): {
  matched: Array<{ item: MobileCatalogItem; qty: number }>;
  remaining: string[];
} {
  const lines = raw
    .split(/[\n,;]+/)
    .map((l) => l.trim())
    .filter(Boolean);

  const matched: Array<{ item: MobileCatalogItem; qty: number }> = [];
  const remaining: string[] = [];

  for (const line of lines) {
    const lower = line.toLowerCase();
    const found = MOBILE_CATALOG.find(
      (i) =>
        lower.includes(i.id) ||
        lower.includes(i.name.toLowerCase().split(" ")[0] ?? "") ||
        (lower.includes("chawal") && i.id === "rice") ||
        (lower.includes("cheeni") && i.id === "sugar") ||
        (lower.includes("patti") && i.id === "tea")
    );
    if (found) {
      matched.push({ item: found, qty: 1 });
    } else {
      remaining.push(line);
    }
  }

  return { matched, remaining };
}
