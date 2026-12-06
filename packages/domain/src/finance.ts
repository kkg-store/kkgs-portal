import type { Paisa } from "./money";

export function computeDrawerExpectedCashPaisa(params: {
  openingFloatPaisa: Paisa;
  cashSalesPaisa: Paisa;
  cashInPaisa: Paisa;
  cashOutPaisa: Paisa;
}): Paisa {
  return (
    params.openingFloatPaisa +
    params.cashSalesPaisa +
    params.cashInPaisa -
    params.cashOutPaisa
  );
}

export function computeReorderQtyThousandths(params: {
  currentStockThousandths: number;
  reorderPointThousandths: number;
  targetStockThousandths: number;
}): number {
  if (params.currentStockThousandths > params.reorderPointThousandths) {
    return 0;
  }
  return Math.max(0, params.targetStockThousandths - params.currentStockThousandths);
}
