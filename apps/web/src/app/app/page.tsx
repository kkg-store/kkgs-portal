"use client";

import Link from "next/link";
import { ArrowUpRight, AlertTriangle, BookOpen, Package, Truck } from "lucide-react";
import {
  AnimatedMoney,
  PageTransition,
  StatusPill,
} from "@dukaan/ui";
import { computeChasePriorityScore, formatPkr, paisa } from "@dukaan/domain";
import { BackofficeShell } from "../../components/BackofficeShell";
import { SAMPLE_ITEMS, SAMPLE_PARTIES } from "../../lib/store/demoSeed";

export default function BackofficeHomePage() {
  const customers = SAMPLE_PARTIES.filter((p) => p.kind === "CUSTOMER");
  const totalReceivable = customers.reduce((s, p) => s + p.balancePaisa, 0);
  const lowStock = SAMPLE_ITEMS.filter(
    (i) => i.stockThousandths <= i.reorderPointThousandths
  );

  const chaseList = customers
    .map((p) => ({
      ...p,
      ...computeChasePriorityScore({
        balancePaisa: paisa(p.balancePaisa),
        oldestUnpaidDays: p.oldestUnpaidDays,
        missedPromisesCount: p.missedPromises,
        daysSinceLastPayment: 18,
      }),
    }))
    .sort((a, b) => b.score - a.score);

  return (
    <BackofficeShell>
      <PageTransition className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--ink)]">
              Shop Pulse &amp; Command Center
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Single source of truth across Counter POS, Khata, Storefront, and Mohalla Delivery.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/counter"
              className="rounded-lg bg-[var(--kkgs-pine)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--primary-hover)]"
            >
              Open Counter POS
            </Link>
          </div>
        </div>

        {/* 4 Equal-Height KPI Tiles */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/app/reports"
            className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)] transition-colors hover:border-[var(--kkgs-pine)]"
          >
            <p className="text-xs font-medium text-[var(--ink-muted)]">Today&apos;s Sales</p>
            <p className="mt-2 text-2xl font-bold text-[var(--ink)]">
              <AnimatedMoney paisa={4825000} />
            </p>
            <p className="mt-1 text-xs text-[var(--success)]">+14% vs 7-day avg</p>
          </Link>

          <Link
            href="/app/khata"
            className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)] transition-colors hover:border-[var(--kkgs-pine)]"
          >
            <p className="text-xs font-medium text-[var(--ink-muted)]">Net Khata Receivable</p>
            <p className="mt-2 text-2xl font-bold text-[var(--ink)]">
              <AnimatedMoney paisa={totalReceivable} />
            </p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              {customers.length} active credit accounts
            </p>
          </Link>

          <Link
            href="/app/orders"
            className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)] transition-colors hover:border-[var(--kkgs-pine)]"
          >
            <p className="text-xs font-medium text-[var(--ink-muted)]">Pending Orders</p>
            <p className="mt-2 font-mono text-2xl font-bold text-[var(--ink)]">3</p>
            <p className="mt-1 text-xs text-[var(--warning)]">1 packing · 1 out for delivery</p>
          </Link>

          <Link
            href="/app/inventory"
            className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)] transition-colors hover:border-[var(--kkgs-pine)]"
          >
            <p className="text-xs font-medium text-[var(--ink-muted)]">Low Stock Alerts</p>
            <p className="mt-2 font-mono text-2xl font-bold text-[var(--danger)]">
              {lowStock.length}
            </p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">Reorder suggested today</p>
          </Link>
        </div>

        {/* Operational Strips */}
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {/* Top Chase List */}
          <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <h2 className="font-semibold text-[var(--ink)]">Top Khata Chase List</h2>
              </div>
              <Link
                href="/app/khata"
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--kkgs-pine)] hover:underline"
              >
                Open Khata <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-4 divide-y divide-[var(--line)]">
              {chaseList.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <p className="font-medium text-[var(--ink)]">{p.name}</p>
                    <p className="text-xs text-[var(--ink-muted)]">Why first: {p.reason}</p>
                  </div>
                  <div className="text-end">
                    <p className="font-mono font-semibold text-[var(--ink)]">
                      {formatPkr(paisa(p.balancePaisa))}
                    </p>
                    <StatusPill label={`Score ${p.score}`} tone={p.score > 50 ? "danger" : "amber"} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Low Stock & Delivery */}
          <div className="space-y-6">
            <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-[var(--warning)]" />
                  <h2 className="font-semibold">Low &amp; Expiring Stock</h2>
                </div>
                <Link href="/app/inventory" className="text-xs font-medium text-[var(--kkgs-pine)] hover:underline">
                  Manage FEFO
                </Link>
              </div>
              <div className="mt-3 space-y-2">
                {lowStock.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-lg bg-[var(--warning-bg)]/60 px-3 py-2 text-xs"
                  >
                    <span className="font-medium text-[var(--ink)]">{item.name}</span>
                    <span className="font-mono font-semibold text-[var(--warning)]">
                      {item.stockThousandths / 1000} {item.baseUnit} left
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-[var(--kkgs-pine)]" />
                  <h2 className="font-semibold">Active Surfaces</h2>
                </div>
                <Package className="h-4 w-4 text-[var(--ink-muted)]" />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <Link href="/pack" className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3 font-medium hover:border-[var(--kkgs-pine)]">
                  Packer Queue (/pack)
                </Link>
                <Link href="/rider" className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3 font-medium hover:border-[var(--kkgs-pine)]">
                  Rider PWA (/rider)
                </Link>
                <Link href="/s/al-noor" className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3 font-medium hover:border-[var(--kkgs-pine)]">
                  Storefront (/s/al-noor)
                </Link>
                <Link href="/me" className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3 font-medium hover:border-[var(--kkgs-pine)]">
                  Customer Mirror (/me)
                </Link>
              </div>
            </section>
          </div>
        </div>
      </PageTransition>
    </BackofficeShell>
  );
}
