import { z } from "zod";

export const RoleSchema = z.enum([
  "SUPER_ADMIN",
  "OWNER",
  "MANAGER",
  "CASHIER",
  "PACKER",
  "RIDER",
  "ACCOUNTANT",
  "CUSTOMER",
]);

export const OrderChannelSchema = z.enum([
  "COUNTER",
  "STOREFRONT",
  "WHATSAPP",
  "PHONE",
  "GROUP_ORDER",
]);

export const OrderStatusSchema = z.enum([
  "NEW",
  "CONFIRMED",
  "PACKING",
  "READY",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "COMPLETED",
  "CANCELLED",
]);

export const PaymentMethodSchema = z.enum([
  "EASYPAISA",
  "JAZZCASH",
  "BANK_TRANSFER",
  "COD",
  "PICKUP_IN_SHOP",
  "KHATA",
]);
export type PaymentMethodType = z.infer<typeof PaymentMethodSchema>;

export const PAYMENT_METHOD_META: Record<
  PaymentMethodType,
  {
    label: string;
    verification: "MANUAL_VERIFIED" | "COD" | "IN_SHOP" | "MANUAL_KHATA_PARTIAL";
    description: string;
    allowedConfirmRoles?: Array<"SUPER_ADMIN" | "OWNER" | "MANAGER">;
  }
> = {
  EASYPAISA: {
    label: "Easypaisa (Manual Verification)",
    verification: "MANUAL_VERIFIED",
    description: "Transfer to shop Easypaisa & enter TID; verified manually by staff.",
  },
  JAZZCASH: {
    label: "JazzCash (Manual Verification)",
    verification: "MANUAL_VERIFIED",
    description: "Transfer to shop JazzCash & enter TID; verified manually by staff.",
  },
  BANK_TRANSFER: {
    label: "Bank Transfer (Manual Verification)",
    verification: "MANUAL_VERIFIED",
    description: "Transfer to shop IBAN/account & enter reference; verified manually.",
  },
  COD: {
    label: "Cash on Delivery (COD)",
    verification: "COD",
    description: "Pay cash to the mohalla rider upon delivery.",
  },
  PICKUP_IN_SHOP: {
    label: "Pickup in Shop & Pay",
    verification: "IN_SHOP",
    description: "Reserve order and pay directly at the shop counter on pickup.",
  },
  KHATA: {
    label: "Add in Khata (Manual Partial Payment)",
    verification: "MANUAL_KHATA_PARTIAL",
    description:
      "Confirmed manually after partial payment is added manually by Admin, Manager, or Owner.",
    allowedConfirmRoles: ["SUPER_ADMIN", "OWNER", "MANAGER"],
  },
};

export const LedgerDirectionSchema = z.enum([
  "UDHAAR_GIVEN",
  "PAISE_MILE",
  "ADJUSTMENT",
]);

export const MotionModeSchema = z.enum(["FULL", "REDUCED", "OFF"]);
export type MotionModeType = z.infer<typeof MotionModeSchema>;
