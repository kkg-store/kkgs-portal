"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatedMoney, Button, StatusPill } from "@dukaan/ui";

const DENOMINATIONS = [5000, 1000, 500, 100, 50, 20, 10];
const EXPECTED_PAISA = 2850000; // Rs 28,500

export default function CounterDrawerPage() {
  const [counts, setCounts] = useState<Record<number, number>>({
    5000: 4,
    1000: 6,
    500: 5,
    100: 0,
    50: 0,
    20: 0,
    10: 0,
  });
  const [closed, setClosed] = useState(false);

  const countedPaisa = DENOMINATIONS.reduce(
    (sum, d) => sum + d * (counts[d] ?? 0) * 100,
    0
  );
  const diffPaisa = countedPaisa - EXPECTED_PAISA;

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/counter" className="text-xs font-semibold text-[var(--kkgs-pine)]">
            &larr; Back to Counter POS
          </Link>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold">
            Drawer Session &amp; PKR Denomination Z-Summary
          </h1>
        </div>
        <StatusPill
          label={
            diffPaisa === 0
              ? "Exact Match Rs 0"
              : `Difference: Rs ${(diffPaisa / 100).toLocaleString("en-PK")}`
          }
          tone={diffPaisa === 0 ? "pine" : "amber"}
        />
      </div>

      <div className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)]">
        <div className="grid gap-3 sm:grid-cols-2">
          {DENOMINATIONS.map((denom) => (
            <div
              key={denom}
              className="flex items-center justify-between rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3 py-2 text-xs"
            >
              <span className="font-mono font-bold">Rs {denom}</span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  value={counts[denom] ?? 0}
                  onChange={(e) =>
                    setCounts((prev) => ({
                      ...prev,
                      [denom]: Math.max(0, Number(e.target.value)),
                    }))
                  }
                  className="w-16 rounded border border-[var(--line-strong)] bg-[var(--surface)] px-2 py-1 text-center font-mono"
                />
                <span className="w-24 text-end font-mono text-[var(--ink-muted)]">
                  Rs {(denom * (counts[denom] ?? 0)).toLocaleString("en-PK")}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-4">
          <div>
            <p className="text-xs text-[var(--ink-muted)]">Counted Cash Total</p>
            <p className="text-2xl font-bold text-[var(--kkgs-pine)]">
              <AnimatedMoney paisa={countedPaisa} />
            </p>
          </div>
          <Button
            variant="primary"
            disabled={closed}
            onClick={() => setClosed(true)}
          >
            {closed ? "Z-Summary Locked" : "Close Drawer & Print Z-Summary"}
          </Button>
        </div>
      </div>
    </main>
  );
}
