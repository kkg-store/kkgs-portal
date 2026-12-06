/**
 * Quantities are stored as integer thousandths of the item's base unit.
 * Example: 2.5 kg = 2500, 0.250 kg = 250, 12 pieces = 12000.
 */

export type QtyThousandths = number;

export function formatQty(thousandths: QtyThousandths, unitLabel?: string): string {
  if (!Number.isInteger(thousandths)) {
    throw new Error(`Expected integer thousandths, got ${thousandths}`);
  }
  const negative = thousandths < 0;
  const abs = Math.abs(thousandths);
  const whole = Math.floor(abs / 1000);
  const frac = abs % 1000;

  let numStr: string;
  if (frac === 0) {
    numStr = String(whole);
  } else {
    const padded = String(frac).padStart(3, "0").replace(/0+$/, "");
    numStr = `${whole}.${padded}`;
  }

  const signed = negative ? `-${numStr}` : numStr;
  return unitLabel ? `${signed} ${unitLabel}` : signed;
}
