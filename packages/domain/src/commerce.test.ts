import { describe, expect, it } from "vitest";
import { convertQtyThousandths, pickFefoBatches, resolveUnitPricePaisa } from "./catalog.js";
import { buildLedgerEntry, computePartyBalancePaisa } from "./khata.js";
import { paisa } from "./money.js";
import { computePosTotals } from "./pos.js";

describe("P2-P4 catalog, POS, and khata domain", () => {
  it("picks FEFO batches in earliest-expiry order", () => {
    const res = pickFefoBatches(
      [
        { id: "b-none", availableThousandths: 5000, expiresAt: null },
        { id: "b-late", availableThousandths: 2000, expiresAt: new Date("2027-06-01") },
        { id: "b-soon", availableThousandths: 1500, expiresAt: new Date("2027-01-01") },
      ],
      3000
    );
    expect(res.remainingThousandths).toBe(0);
    expect(res.allocations).toEqual([
      { batchId: "b-soon", allocatedThousandths: 1500 },
      { batchId: "b-late", allocatedThousandths: 1500 },
    ]);
  });

  it("converts rational units and resolves pricing precedence", () => {
    expect(
      convertQtyThousandths(2000, {
        fromUnit: "darjan",
        toUnit: "pcs",
        numerator: 12,
        denominator: 1,
      })
    ).toBe(24000);

    expect(
      resolveUnitPricePaisa({
        promoPricePaisa: paisa(9500),
        priceListPaisa: paisa(10000),
        basePricePaisa: paisa(11000),
      })
    ).toBe(9500n);
  });

  it("computes POS totals with integer paisa and udhaar split", () => {
    const totals = computePosTotals(
      [{ itemId: "rice", qtyThousandths: 2500, unitPricePaisa: paisa(20000) }], // 2.5kg @ Rs 200 = Rs 500
      paisa(30000) // Rs 300 cash
    );
    expect(totals.netTotalPaisa).toBe(50000n);
    expect(totals.cashPaidPaisa).toBe(30000n);
    expect(totals.udhaarPaisa).toBe(20000n);
    expect(totals.changeDuePaisa).toBe(0n);
  });

  it("computes append-only khata balance and hash chain", () => {
    const e1 = buildLedgerEntry({
      id: "e1",
      shopId: "s1",
      partyId: "p1",
      direction: "UDHAAR_GIVEN",
      amountPaisa: paisa(50000),
      prevHash: "GENESIS",
    });
    const e2 = buildLedgerEntry({
      id: "e2",
      shopId: "s1",
      partyId: "p1",
      direction: "PAISE_MILE",
      amountPaisa: paisa(20000),
      prevHash: e1.hash,
    });
    expect(computePartyBalancePaisa([e1, e2])).toBe(30000n);
  });
});
