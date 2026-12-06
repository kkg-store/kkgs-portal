export interface SeedItem {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  nameUr: string;
  category: string;
  unitPricePaisa: number;
  costPricePaisa: number;
  baseUnit: "kg" | "pcs" | "L";
  stockThousandths: number;
  reorderPointThousandths: number;
  isLoose: boolean;
  isFavorite: boolean;
  expiryDate?: string;
}

export interface SeedParty {
  id: string;
  name: string;
  phone: string;
  kind: "CUSTOMER" | "SUPPLIER";
  balancePaisa: number;
  creditLimitPaisa: number;
  oldestUnpaidDays: number;
  missedPromises: number;
}

export const SAMPLE_SHOP = {
  id: "shop-kkgs",
  slug: "kkgs",
  name: "Kamran Karyana General Store (KKGS)",
  shortName: "KKGS",
  nameUr: "کامران کریانہ اینڈ جنرل اسٹور",
  phone: "+923001234567",
  address: "Block B, Gulshan-e-Iqbal, Karachi",
  isSample: true,
};

export const SAMPLE_ITEMS: SeedItem[] = [
  {
    id: "rice",
    sku: "GR-001",
    barcode: "8961001001001",
    name: "Super Kernel Basmati Rice",
    nameUr: "سپر کرنل باسمتی چاول",
    category: "Grains & Flour",
    unitPricePaisa: 34000,
    costPricePaisa: 29500,
    baseUnit: "kg",
    stockThousandths: 42000,
    reorderPointThousandths: 15000,
    isLoose: true,
    isFavorite: true,
  },
  {
    id: "sugar",
    sku: "GR-002",
    barcode: "8961001001002",
    name: "Refined White Sugar",
    nameUr: "سفید چینی",
    category: "Grains & Flour",
    unitPricePaisa: 15500,
    costPricePaisa: 13800,
    baseUnit: "kg",
    stockThousandths: 68000,
    reorderPointThousandths: 20000,
    isLoose: true,
    isFavorite: true,
  },
  {
    id: "oil",
    sku: "OIL-001",
    barcode: "8961001001003",
    name: "Cooking Oil Pouch 1L",
    nameUr: "کوکنگ آئل 1 لیٹر",
    category: "Oils & Ghee",
    unitPricePaisa: 52000,
    costPricePaisa: 47500,
    baseUnit: "pcs",
    stockThousandths: 36000,
    reorderPointThousandths: 12000,
    isLoose: false,
    isFavorite: true,
    expiryDate: "2027-03-15",
  },
  {
    id: "atta",
    sku: "GR-003",
    barcode: "8961001001004",
    name: "Chakki Atta 10kg Bag",
    nameUr: "چکی آٹا 10 کلو تھیلا",
    category: "Grains & Flour",
    unitPricePaisa: 145000,
    costPricePaisa: 131000,
    baseUnit: "pcs",
    stockThousandths: 18000,
    reorderPointThousandths: 10000,
    isLoose: false,
    isFavorite: true,
  },
  {
    id: "tea",
    sku: "BEV-001",
    barcode: "8961001001005",
    name: "Tapal Danedar Tea 450g",
    nameUr: "ٹپال دانے دار چائے 450 گرام",
    category: "Tea & Beverages",
    unitPricePaisa: 78000,
    costPricePaisa: 71000,
    baseUnit: "pcs",
    stockThousandths: 24000,
    reorderPointThousandths: 8000,
    isLoose: false,
    isFavorite: true,
    expiryDate: "2027-01-20",
  },
  {
    id: "milk",
    sku: "DRY-001",
    barcode: "8961001001006",
    name: "Full Cream Milk 1L Pack",
    nameUr: "فل کریم دودھ 1 لیٹر",
    category: "Dairy",
    unitPricePaisa: 29500,
    costPricePaisa: 26800,
    baseUnit: "pcs",
    stockThousandths: 14000,
    reorderPointThousandths: 24000,
    isLoose: false,
    isFavorite: false,
    expiryDate: "2026-12-22",
  },
  {
    id: "eggs",
    sku: "DRY-002",
    barcode: "8961001001007",
    name: "Farm Fresh Eggs (12 pcs)",
    nameUr: "فارمی انڈے (1 درجن)",
    category: "Dairy",
    unitPricePaisa: 36000,
    costPricePaisa: 31500,
    baseUnit: "pcs",
    stockThousandths: 22000,
    reorderPointThousandths: 10000,
    isLoose: false,
    isFavorite: true,
  },
  {
    id: "daal",
    sku: "GR-004",
    barcode: "8961001001008",
    name: "Daal Chana Grade-A",
    nameUr: "دال چنا",
    category: "Grains & Flour",
    unitPricePaisa: 31000,
    costPricePaisa: 26500,
    baseUnit: "kg",
    stockThousandths: 29000,
    reorderPointThousandths: 10000,
    isLoose: true,
    isFavorite: false,
  },
];

export const SAMPLE_PARTIES: SeedParty[] = [
  {
    id: "party-tariq",
    name: "Tariq Mahmood",
    phone: "+923001112233",
    kind: "CUSTOMER",
    balancePaisa: 450000,
    creditLimitPaisa: 1000000,
    oldestUnpaidDays: 34,
    missedPromises: 1,
  },
  {
    id: "party-fatima",
    name: "Fatima Bibi",
    phone: "+923214445566",
    kind: "CUSTOMER",
    balancePaisa: 185000,
    creditLimitPaisa: 500000,
    oldestUnpaidDays: 12,
    missedPromises: 0,
  },
  {
    id: "party-bilal",
    name: "Bilal Ahmed",
    phone: "+923337778899",
    kind: "CUSTOMER",
    balancePaisa: 920000,
    creditLimitPaisa: 800000,
    oldestUnpaidDays: 48,
    missedPromises: 2,
  },
  {
    id: "party-supplier-1",
    name: "Karachi Wholesale Mills",
    phone: "+923009998877",
    kind: "SUPPLIER",
    balancePaisa: 3200000,
    creditLimitPaisa: 10000000,
    oldestUnpaidDays: 15,
    missedPromises: 0,
  },
];
