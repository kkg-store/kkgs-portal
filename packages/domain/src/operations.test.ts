import { describe, expect, it } from "vitest";
import { computeDrawerExpectedCashPaisa, computeReorderQtyThousandths } from "./finance.js";
import { paisa } from "./money.js";
import { assertOrderTransition, canTransitionOrder, computeCodReconciliation } from "./orders.js";
import { computeNetPayrollPaisa } from "./staff.js";

describe("P5-P10 orders, staff, and finance domain", () => {
  it("enforces order state machine and COD reconciliation", () => {
    expect(canTransitionOrder("PLACED", "CONFIRMED")).toBe(true);
    expect(canTransitionOrder("DELIVERED", "CANCELLED")).toBe(false);
    expect(() => assertOrderTransition("DELIVERED", "PACKING")).toThrow();

    const cod = computeCodReconciliation({
      expectedCodPaisa: paisa(150000),
      collectedCashPaisa: paisa(150000),
    });
    expect(cod.isBalanced).toBe(true);
    expect(cod.variancePaisa).toBe(0n);
  });

  it("computes net payroll in integer paisa", () => {
    const net = computeNetPayrollPaisa({
      baseSalaryPaisa: paisa(2500000),
      perDeliveryRatePaisa: paisa(5000),
      deliveriesCompleted: 40,
      advancesPaisa: paisa(200000),
      deductionsPaisa: paisa(0),
    });
    expect(net).toBe(2500000n);
  });

  it("computes drawer expected cash and reorder quantity", () => {
    expect(
      computeDrawerExpectedCashPaisa({
        openingFloatPaisa: paisa(500000),
        cashSalesPaisa: paisa(1200000),
        cashInPaisa: paisa(100000),
        cashOutPaisa: paisa(300000),
      })
    ).toBe(1500000n);

    expect(
      computeReorderQtyThousandths({
        currentStockThousandths: 2000,
        reorderPointThousandths: 5000,
        targetStockThousandths: 20000,
      })
    ).toBe(18000);
  });
});
