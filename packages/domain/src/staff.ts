import type { Paisa } from "./money";

export interface PayrollInput {
  baseSalaryPaisa: Paisa;
  perDeliveryRatePaisa: Paisa;
  deliveriesCompleted: number;
  advancesPaisa: Paisa;
  deductionsPaisa: Paisa;
}

export function computeNetPayrollPaisa(input: PayrollInput): Paisa {
  const deliveryPay = input.perDeliveryRatePaisa * BigInt(input.deliveriesCompleted);
  const gross = input.baseSalaryPaisa + deliveryPay;
  return gross - input.advancesPaisa - input.deductionsPaisa;
}
