"use client";

import { useState } from "react";
import { BarChart3, ShieldCheck } from "lucide-react";
import { Button, PageTransition, StatusPill } from "@dukaan/ui";
import { forecastWma28DaySeasonal } from "@dukaan/domain";
import { BackofficeShell } from "../../../components/BackofficeShell";
import { SAMPLE_ITEMS } from "../../../lib/store/demoSeed";

export default function ReportsPage() {
  const [invariants, setInvariants] = useState<
    Array<{ code: string; name: string; passed: boolean; expected: string; actual: string }>
  >([]);

  async function runReconcile() {
    const res = await fetch("/api/cron/reconcile", { method: "POST" });
    const json = (await res.json()) as {
      ok: boolean;
      data?: { checks: Array<{ code: string; name: string; passed: boolean; expected: string; actual: string }> };
    };
    if (json.ok && json.data) {
      setInvariants(json.data.checks);
    }
  }

  const milkForecast = forecastWma28DaySeasonal({
    dailyUnitsThousandths: [4000, 5000, 4000, 6000, 5000, 7000, 6000],
    horizonDays: 14,
    currentStockThousandths: SAMPLE_ITEMS.find((i) => i.id === "milk")?.stockThousandths ?? 14000,
  });

  return (
    <BackofficeShell>
      <PageTransition className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
              Reports, Demand Sparks (S20) &amp; Reconciliation
            </h1>
            <p className="text-xs text-[var(--ink-secondary)]">
              Explainable 28-day weighted moving average forecasts and automated I1–I7 mathematical invariants.
            </p>
          </div>
          <Button size="sm" variant="primary" onClick={runReconcile}>
            <ShieldCheck className="h-4 w-4" />
            Run Invariant Reconciliation (I1–I7)
          </Button>
        </div>

        {/* Demand Sparks (S20) */}
        <section className="mt-6 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[var(--kkgs-pine)]" />
            <h2 className="text-sm font-bold">Demand Sparks 14-Day Forecast (S20)</h2>
          </div>
          <div className="mt-3 rounded-lg border border-[var(--line)] bg-[var(--paper)] p-4 text-xs">
            <p className="font-semibold text-[var(--ink)]">
              Full Cream Milk 1L Pack — Stockout Warning in {milkForecast.daysUntilStockout} days
            </p>
            <p className="mt-1 text-[var(--ink-secondary)]">
              Projected 14-day demand: {milkForecast.projectedHorizonThousandths / 1000} pcs ·{" "}
              {milkForecast.explanation}
            </p>
          </div>
        </section>

        {/* Invariant Results */}
        {invariants.length > 0 ? (
          <div className="mt-6 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--line)] bg-[var(--paper)] text-[var(--ink-muted)]">
                <tr>
                  <th className="px-4 py-2.5">Code</th>
                  <th className="px-4 py-2.5">Invariant</th>
                  <th className="px-4 py-2.5">Expected</th>
                  <th className="px-4 py-2.5">Actual</th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {invariants.map((inv) => (
                  <tr key={inv.code}>
                    <td className="px-4 py-2.5 font-mono font-bold">{inv.code}</td>
                    <td className="px-4 py-2.5">{inv.name}</td>
                    <td className="px-4 py-2.5 font-mono">{inv.expected}</td>
                    <td className="px-4 py-2.5 font-mono">{inv.actual}</td>
                    <td className="px-4 py-2.5">
                      <StatusPill label={inv.passed ? "PASS" : "FAIL"} tone={inv.passed ? "pine" : "danger"} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </PageTransition>
    </BackofficeShell>
  );
}
