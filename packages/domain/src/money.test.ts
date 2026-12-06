import { describe, expect, it } from "vitest";
import { addPaisa, applyBps, formatPkr, paisa, subPaisa } from "./money.js";
import { formatQty } from "./quantity.js";
import { normalizePkPhone } from "./phone.js";
import { normalizeSearchText } from "./search.js";

describe("domain money & units", () => {
  it("computes integer paisa and bps accurately", () => {
    const p = paisa(15050);
    expect(addPaisa(p, paisa(4950))).toBe(20000n);
    expect(subPaisa(p, paisa(50))).toBe(15000n);
    expect(applyBps(paisa(10000), 1750)).toBe(1750n); // 17.5% of Rs 100 = Rs 17.50
    expect(formatPkr(paisa(123450))).toBe("Rs 1,234.50");
    expect(formatPkr(paisa(10000))).toBe("Rs 100");
  });

  it("formats thousandths quantities", () => {
    expect(formatQty(2500, "kg")).toBe("2.5 kg");
    expect(formatQty(250, "kg")).toBe("0.25 kg");
    expect(formatQty(12000, "pcs")).toBe("12 pcs");
  });

  it("normalizes Pakistani phone numbers", () => {
    expect(normalizePkPhone("0300-1234567")).toBe("+923001234567");
    expect(normalizePkPhone("+92 321 7654321")).toBe("+923217654321");
    expect(normalizePkPhone("12345")).toBeNull();
  });

  it("normalizes search text", () => {
    expect(normalizeSearchText("  Chawal  Basmati  ")).toBe("chawal basmati");
  });
});
