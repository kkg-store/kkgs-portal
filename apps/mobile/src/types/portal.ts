import type { PaymentMethodType, Role } from "@dukaan/contracts";

export type AppSection =
  | "SHOP"
  | "POS"
  | "OPS"
  | "KHATA"
  | "BACKOFFICE";

export type BackofficeSubView =
  | "DASHBOARD"
  | "CATALOG"
  | "INVENTORY"
  | "FINANCE"
  | "REPORTS"
  | "STAFF"
  | "COMMS"
  | "SETTINGS"
  | "ONBOARDING"
  | "ADMIN"
  | "AUTH";

export type OrderStatusType =
  | "NEW"
  | "CONFIRMED"
  | "PACKING"
  | "READY"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "COMPLETED"
  | "CANCELLED";

export type OrderChannelType =
  | "COUNTER"
  | "STOREFRONT"
  | "WHATSAPP"
  | "PHONE"
  | "GROUP_ORDER";

export type PaymentVerifyStatus =
  | "PENDING_MANUAL"
  | "VERIFIED"
  | "COD_DUE"
  | "COD_COLLECTED"
  | "KHATA_PENDING_PARTIAL"
  | "KHATA_PARTIAL_CONFIRMED";

export interface PortalCatalogItem {
  id: string;
  sku: string;
  name: string;
  nameUr: string;
  category: string;
  unitPricePaisa: number;
  costPricePaisa: number;
  unit: string;
  stockQty: number;
  lowStockThreshold: number;
  isFeatured?: boolean;
}

export interface OrderLineItem {
  itemId: string;
  name: string;
  qty: number;
  unitPricePaisa: number;
  lineTotalPaisa: number;
}

export interface PortalOrder {
  id: string;
  code: string;
  receiptToken: string;
  channel: OrderChannelType;
  customerName: string;
  customerPhone: string;
  address: string;
  status: OrderStatusType;
  paymentMethod: PaymentMethodType;
  paymentStatus: PaymentVerifyStatus;
  txRef?: string;
  receiptUrl?: string;
  partialPaidPaisa?: number;
  subtotalPaisa: number;
  discountPaisa: number;
  totalPaisa: number;
  cashTenderedPaisa?: number;
  changeDuePaisa?: number;
  items: OrderLineItem[];
  packedBy?: string;
  shelfBin?: string;
  riderName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface KhataEntry {
  id: string;
  partyId: string;
  direction: "UDHAAR_GIVEN" | "PAISE_MILE" | "ADJUSTMENT";
  amountPaisa: number;
  note: string;
  confirmedBy?: string;
  hash: string;
  createdAt: string;
}

export interface KhataParty {
  id: string;
  name: string;
  phone: string;
  mohalla: string;
  balancePaisa: number; // positive = customer owes shop
  creditLimitPaisa: number;
  partialConfirmed: boolean;
  lastReminderAt?: string;
}

export interface OfflineSyncItem {
  id: string;
  kind: "POS_CHECKOUT" | "KHATA_ENTRY" | "ORDER_STATUS" | "NEWSLETTER";
  payload: Record<string, unknown>;
  createdAt: string;
  status: "PENDING" | "SYNCED" | "FAILED";
  error?: string;
}

export interface CashDrawerShift {
  id: string;
  openedBy: string;
  openedAt: string;
  openingFloatPaisa: number;
  cashSalesPaisa: number;
  cashRefundsPaisa: number;
  expensesPaisa: number;
  expectedClosingPaisa: number;
  status: "OPEN" | "CLOSED";
}

export interface FinanceExpense {
  id: string;
  title: string;
  category: "UTILITIES" | "STOCK_PURCHASE" | "SALARY" | "DELIVERY" | "OTHER";
  amountPaisa: number;
  createdAt: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: Role;
  phone: string;
  cnicLast4: string;
  badgeCode: string;
  pin: string;
  active: boolean;
}

export interface PortalNotification {
  id: string;
  title: string;
  body: string;
  category: "PAYMENT" | "ORDER" | "KHATA" | "STOCK" | "SYSTEM";
  read: boolean;
  createdAt: string;
}

export interface CommsLog {
  id: string;
  channel: "WHATSAPP" | "SMS" | "EMAIL" | "PUSH";
  recipient: string;
  message: string;
  status: "SENT" | "QUEUED";
  createdAt: string;
}

export interface AiChatMessage {
  id: string;
  sender: "USER" | "COPILOT";
  text: string;
  createdAt: string;
}

export interface ShopSettings {
  shopName: string;
  slug: string;
  tagline: string;
  phone: string;
  address: string;
  easypaisaNumber: string;
  jazzcashNumber: string;
  bankIban: string;
  apiBaseUrl: string;
  language: "en" | "ur";
  onboardingDone: boolean;
}
