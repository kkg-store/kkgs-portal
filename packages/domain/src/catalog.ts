import type { Paisa } from "./money";
import type { QtyThousandths } from "./quantity";

export interface UnitConversionRule {
  fromUnit: string;
  toUnit: string;
  /** Rational multiplier: numerator / denominator */
  numerator: number;
  denominator: number;
}

export function convertQtyThousandths(
  qty: QtyThousandths,
  rule: UnitConversionRule
): QtyThousandths {
  if (!Number.isInteger(qty) || rule.denominator <= 0) {
    throw new Error("Invalid quantity or conversion denominator");
  }
  return Math.round((qty * rule.numerator) / rule.denominator);
}

export interface StockBatchCandidate {
  id: string;
  availableThousandths: QtyThousandths;
  expiresAt: Date | null;
}

export interface FefoAllocation {
  batchId: string;
  allocatedThousandths: QtyThousandths;
}

/**
 * First-Expired, First-Out (FEFO) batch picker. Batches with earliest expiry
 * are consumed first; non-expiring batches are consumed last.
 */
export function pickFefoBatches(
  batches: StockBatchCandidate[],
  requiredThousandths: QtyThousandths
): { allocations: FefoAllocation[]; remainingThousandths: QtyThousandths } {
  const sorted = [...batches]
    .filter((b) => b.availableThousandths > 0)
    .sort((a, b) => {
      if (a.expiresAt && b.expiresAt) {
        return a.expiresAt.getTime() - b.expiresAt.getTime();
      }
      if (a.expiresAt) return -1;
      if (b.expiresAt) return 1;
      return 0;
    });

  let remaining = requiredThousandths;
  const allocations: FefoAllocation[] = [];

  for (const batch of sorted) {
    if (remaining <= 0) break;
    const take = Math.min(batch.availableThousandths, remaining);
    allocations.push({ batchId: batch.id, allocatedThousandths: take });
    remaining -= take;
  }

  return { allocations, remainingThousandths: remaining };
}

export function resolveUnitPricePaisa(params: {
  promoPricePaisa?: Paisa | null;
  priceListPaisa?: Paisa | null;
  basePricePaisa: Paisa;
}): Paisa {
  if (params.promoPricePaisa != null) return params.promoPricePaisa;
  if (params.priceListPaisa != null) return params.priceListPaisa;
  return params.basePricePaisa;
}
