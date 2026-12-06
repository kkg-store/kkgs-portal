"use client";

import Link from "next/link";
import {
  ChaiRegisterPreloader,
  KineticHeadline,
  KineticTicker,
  PaperPineShaderBackground,
  StatusPill,
} from "@dukaan/ui";
import { formatPkr, paisa } from "@dukaan/domain";
import { SAMPLE_ITEMS, SAMPLE_SHOP } from "../../../lib/store/demoSeed";

export default function CustomerCounterBoardPage() {
  const rateItems = SAMPLE_ITEMS.filter((i) => i.isFavorite).slice(0, 8);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[var(--paper)] px-6 py-8">
      <PaperPineShaderBackground variant="idle" />
      <div className="relative z-10 mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)]/90 p-5 shadow-[var(--shadow-sm)]">
          <div>
            <StatusPill label="Customer Display · Today's Rates" tone="pine" />
            <KineticHeadline
              text={SAMPLE_SHOP.name}
              className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--kkgs-pine)]"
            />
            <p className="text-xs text-[var(--ink-secondary)]">
              {SAMPLE_SHOP.address} · {SAMPLE_SHOP.phone}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ChaiRegisterPreloader label="COUNTER OPEN" />
            <Link
              href="/counter"
              className="rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--kkgs-pine)]"
            >
              Back to POS
            </Link>
          </div>
        </div>

        <KineticTicker
          items={rateItems.map(
            (i) => `${i.name}: ${formatPkr(paisa(i.unitPricePaisa))} / ${i.baseUnit}`
          )}
        />

        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          {rateItems.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[var(--line)] bg-[var(--surface)]/95 p-4 shadow-[var(--shadow-sm)]"
            >
              <p className="font-mono text-[10px] text-[var(--ink-muted)]">
                {item.category}
              </p>
              <h2 className="mt-1 font-semibold text-[var(--ink)]">{item.name}</h2>
              <p className="text-xs text-[var(--ink-muted)]">{item.nameUr}</p>
              <p className="mt-3 font-mono text-lg font-bold tabular-nums text-[var(--kkgs-pine)]">
                {formatPkr(paisa(item.unitPricePaisa))}
                <span className="text-xs font-normal text-[var(--ink-muted)]">
                  {" "}
                  / {item.baseUnit}
                </span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
