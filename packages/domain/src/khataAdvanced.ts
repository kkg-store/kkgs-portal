import type { Paisa } from "./money";

export interface AgeingBucketsPaisa {
  d0_7: Paisa;
  d8_30: Paisa;
  d31_60: Paisa;
  d61_90: Paisa;
  d90Plus: Paisa;
}

export function computeAgeingBuckets(
  items: Array<{ amountPaisa: Paisa; ageDays: number }>
): AgeingBucketsPaisa {
  const buckets: AgeingBucketsPaisa = {
    d0_7: 0n,
    d8_30: 0n,
    d31_60: 0n,
    d61_90: 0n,
    d90Plus: 0n,
  };

  for (const item of items) {
    if (item.amountPaisa <= 0n) continue;
    if (item.ageDays <= 7) buckets.d0_7 += item.amountPaisa;
    else if (item.ageDays <= 30) buckets.d8_30 += item.amountPaisa;
    else if (item.ageDays <= 60) buckets.d31_60 += item.amountPaisa;
    else if (item.ageDays <= 90) buckets.d61_90 += item.amountPaisa;
    else buckets.d90Plus += item.amountPaisa;
  }

  return buckets;
}

export function computeChasePriorityScore(params: {
  balancePaisa: Paisa;
  oldestUnpaidDays: number;
  missedPromisesCount: number;
  daysSinceLastPayment: number;
}): { score: number; reason: string } {
  const amountScore = Math.min(50, Number(params.balancePaisa / 100000n));
  const ageScore = Math.min(30, Math.floor(params.oldestUnpaidDays / 2));
  const promiseScore = Math.min(20, params.missedPromisesCount * 10);
  const recencyBonus = params.daysSinceLastPayment > 14 ? 10 : 0;
  const score = amountScore + ageScore + promiseScore + recencyBonus;

  const reasons: string[] = [];
  if (params.oldestUnpaidDays >= 30)
    reasons.push(`${params.oldestUnpaidDays}d overdue`);
  if (params.missedPromisesCount > 0)
    reasons.push(`${params.missedPromisesCount} missed promise(s)`);
  if (params.balancePaisa >= 1000000n) reasons.push("High balance");

  return {
    score,
    reason: reasons.length > 0 ? reasons.join(" · ") : "Routine follow-up",
  };
}

/**
 * S11 Behavioral-only Udhaar Guardrail.
 * Strictly forbids demographic, identity, or neighborhood attributes.
 */
export function computeGuardrailSuggestion(behavior: {
  onTimePaymentsCount: number;
  missedPromisesCount: number;
  currentBalancePaisa: Paisa;
  creditLimitPaisa: Paisa;
}): {
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  suggestedAction: string;
} {
  if (
    behavior.missedPromisesCount >= 2 ||
    (behavior.creditLimitPaisa > 0n &&
      behavior.currentBalancePaisa > behavior.creditLimitPaisa)
  ) {
    return {
      riskLevel: "HIGH",
      suggestedAction:
        "Require manager PIN for additional udhaar; offer installment split.",
    };
  }
  if (behavior.missedPromisesCount === 1 || behavior.onTimePaymentsCount === 0) {
    return {
      riskLevel: "MEDIUM",
      suggestedAction: "Send polite reminder before increasing credit limit.",
    };
  }
  return {
    riskLevel: "LOW",
    suggestedAction: "Good payment history; standard credit terms apply.",
  };
}
