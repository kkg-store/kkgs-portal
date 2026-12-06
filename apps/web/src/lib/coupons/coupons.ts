export interface ShopCoupon {
  code: string;
  label: string;
  kind: "PERCENT_BPS" | "FLAT_PAISA";
  value: number; // bps (1000 = 10%) or integer paisa
  minSubtotalPaisa: number;
  maxDiscountPaisa?: number;
  active: boolean;
}

export const SHOP_COUPONS: ShopCoupon[] = [
  {
    code: "KKGS10",
    label: "10% OFF Rashan & Groceries",
    kind: "PERCENT_BPS",
    value: 1000,
    minSubtotalPaisa: 50000,
    maxDiscountPaisa: 50000,
    active: true,
  },
  {
    code: "JUMMA50",
    label: "Rs 50 OFF Jumma Special",
    kind: "FLAT_PAISA",
    value: 5000,
    minSubtotalPaisa: 50000,
    active: true,
  },
  {
    code: "RASHAN150",
    label: "Rs 150 OFF Monthly Rashan (Rs 2,000+)",
    kind: "FLAT_PAISA",
    value: 15000,
    minSubtotalPaisa: 200000,
    active: true,
  },
  {
    code: "FIRST100",
    label: "Rs 100 OFF First Order",
    kind: "FLAT_PAISA",
    value: 10000,
    minSubtotalPaisa: 80000,
    active: true,
  },
];

export function applyCouponCode(
  rawCode: string,
  subtotalPaisa: number
): {
  ok: boolean;
  coupon?: ShopCoupon;
  discountPaisa: number;
  netTotalPaisa: number;
  reason?: string;
} {
  const code = rawCode.trim().toUpperCase();
  const coupon = SHOP_COUPONS.find((c) => c.code === code && c.active);
  if (!coupon) {
    return {
      ok: false,
      discountPaisa: 0,
      netTotalPaisa: subtotalPaisa,
      reason: "Invalid or inactive coupon code.",
    };
  }
  if (subtotalPaisa < coupon.minSubtotalPaisa) {
    return {
      ok: false,
      discountPaisa: 0,
      netTotalPaisa: subtotalPaisa,
      reason: `Minimum order Rs ${Math.round(coupon.minSubtotalPaisa / 100)} required.`,
    };
  }

  let discountPaisa =
    coupon.kind === "PERCENT_BPS"
      ? Math.round((subtotalPaisa * coupon.value) / 10000)
      : coupon.value;

  if (coupon.maxDiscountPaisa !== undefined) {
    discountPaisa = Math.min(discountPaisa, coupon.maxDiscountPaisa);
  }
  discountPaisa = Math.min(discountPaisa, subtotalPaisa);

  return {
    ok: true,
    coupon,
    discountPaisa,
    netTotalPaisa: subtotalPaisa - discountPaisa,
  };
}
