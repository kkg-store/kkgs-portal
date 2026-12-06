export function forecastWma28DaySeasonal(params: {
  dailyUnitsThousandths: number[];
  horizonDays: number;
  currentStockThousandths: number;
}): {
  projectedDailyThousandths: number;
  projectedHorizonThousandths: number;
  daysUntilStockout: number | null;
  explanation: string;
} {
  const series = params.dailyUnitsThousandths.slice(-28);
  if (series.length === 0) {
    return {
      projectedDailyThousandths: 0,
      projectedHorizonThousandths: 0,
      daysUntilStockout: null,
      explanation: "No recent sales history in the last 28 days.",
    };
  }

  let weightedSum = 0;
  let weightTotal = 0;
  for (let i = 0; i < series.length; i++) {
    const weight = i + 1;
    weightedSum += (series[i] ?? 0) * weight;
    weightTotal += weight;
  }

  const projectedDailyThousandths = Math.round(weightedSum / weightTotal);
  const projectedHorizonThousandths =
    projectedDailyThousandths * Math.max(1, params.horizonDays);
  const daysUntilStockout =
    projectedDailyThousandths > 0
      ? Math.floor(params.currentStockThousandths / projectedDailyThousandths)
      : null;

  return {
    projectedDailyThousandths,
    projectedHorizonThousandths,
    daysUntilStockout,
    explanation: `Weighted 28-day moving average (${series.length} days sampled; recent days weighted higher).`,
  };
}

export interface InvariantCheckRow {
  code: "I1" | "I2" | "I3" | "I4" | "I5" | "I6" | "I7";
  name: string;
  passed: boolean;
  expected: string;
  actual: string;
}

export function verifyFinancialInvariants(checks: InvariantCheckRow[]): {
  allPassed: boolean;
  failedCount: number;
  checks: InvariantCheckRow[];
} {
  const failedCount = checks.filter((c) => !c.passed).length;
  return {
    allPassed: failedCount === 0,
    failedCount,
    checks,
  };
}
