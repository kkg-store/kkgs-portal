import { applyBps, type Paisa } from "./money";
import type { QtyThousandths } from "./quantity";

export interface PosLineInput {
  itemId: string;
  qtyThousandths: QtyThousandths;
  unitPricePaisa: Paisa;
  discountBps?: number;
}

export interface PosTotals {
  subtotalPaisa: Paisa;
  discountPaisa: Paisa;
  netTotalPaisa: Paisa;
  cashPaidPaisa: Paisa;
  udhaarPaisa: Paisa;
  changeDuePaisa: Paisa;
}

export function computePosTotals(
  lines: PosLineInput[],
  cashTenderedPaisa: Paisa
): PosTotals {
  let subtotalPaisa = 0n;
  let discountPaisa = 0n;

  for (const line of lines) {
    // qtyThousandths * unitPricePaisa / 1000 with half-up integer rounding
    const raw = BigInt(line.qtyThousandths) * line.unitPricePaisa;
    const lineGross = (raw + 500n) / 1000n;
    const lineDisc = line.discountBps ? applyBps(lineGross, line.discountBps) : 0n;
    subtotalPaisa += lineGross;
    discountPaisa += lineDisc;
  }

  const netTotalPaisa = subtotalPaisa - discountPaisa;
  const diff = cashTenderedPaisa - netTotalPaisa;
  const changeDuePaisa = diff > 0n ? diff : 0n;
  const cashPaidPaisa = diff >= 0n ? netTotalPaisa : cashTenderedPaisa;
  const udhaarPaisa = diff < 0n ? -diff : 0n;

  return {
    subtotalPaisa,
    discountPaisa,
    netTotalPaisa,
    cashPaidPaisa,
    udhaarPaisa,
    changeDuePaisa,
  };
}
