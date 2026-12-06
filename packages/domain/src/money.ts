/**
 * Pure integer arithmetic for Pakistani Rupees in paisa (1 PKR = 100 paisa).
 * Zero floating-point math allowed.
 */

export type Paisa = bigint;

export function paisa(amount: number | bigint | string): Paisa {
  if (typeof amount === "bigint") return amount;
  if (typeof amount === "number") {
    if (!Number.isInteger(amount)) {
      throw new Error(`Expected integer paisa, got ${amount}`);
    }
    return BigInt(amount);
  }
  return BigInt(amount);
}

export function addPaisa(a: Paisa, b: Paisa): Paisa {
  return a + b;
}

export function subPaisa(a: Paisa, b: Paisa): Paisa {
  return a - b;
}

/**
 * Multiply integer paisa by integer basis points (100 bps = 1%, 10000 bps = 100%)
 * using half-up integer rounding.
 */
export function applyBps(amount: Paisa, bps: number): Paisa {
  if (!Number.isInteger(bps)) {
    throw new Error(`Expected integer bps, got ${bps}`);
  }
  const numerator = amount * BigInt(bps);
  const sign = numerator < 0n ? -1n : 1n;
  const abs = numerator < 0n ? -numerator : numerator;
  return sign * ((abs + 5000n) / 10000n);
}

/**
 * Format integer paisa as "Rs 1,234.50" or "Rs 1,234" without floating-point math.
 */
export function formatPkr(amount: Paisa, options?: { showZeroPaisa?: boolean }): string {
  const negative = amount < 0n;
  const abs = negative ? -amount : amount;
  const rupees = abs / 100n;
  const remPaisa = abs % 100n;

  const rupeesStr = rupees.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const prefix = negative ? "-Rs " : "Rs ";

  if (remPaisa === 0n && !options?.showZeroPaisa) {
    return `${prefix}${rupeesStr}`;
  }
  const paisaStr = remPaisa.toString().padStart(2, "0");
  return `${prefix}${rupeesStr}.${paisaStr}`;
}
