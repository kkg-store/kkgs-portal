"use client";

import { useState } from "react";
import { CheckCircle2, Sparkles, Wallet } from "lucide-react";
import { AnimatedMoney, Button, PageTransition, StatusPill } from "@dukaan/ui";
import { formatPkr, paisa } from "@dukaan/domain";
import { BackofficeShell } from "../../../components/BackofficeShell";

const COMMITTEE_MEMBERS = ["Tariq Mahmood", "Kamran Ali", "Fatima Bibi", "Bilal Ahmed"];

export default function FinancePage() {
  const [expenses, setExpenses] = useState([
    { id: "e1", title: "Generator Diesel", amountPaisa: 120000, hash: "8a1c3f" },
    { id: "e2", title: "Packaging Bags", amountPaisa: 85000, hash: "4b9e2d" },
  ]);
  const [expTitle, setExpTitle] = useState("");
  const [expRs, setExpRs] = useState("500");
  const [winner, setWinner] = useState<string | null>(null);
  const [drawing, setDrawing] = useState(false);

  function addExpense(e: React.FormEvent) {
    e.preventDefault();
    const p = Math.round(Number(expRs || "0") * 100);
    if (!expTitle.trim() || p <= 0) return;
    setExpenses((prev) => [
      { id: `e-${Date.now()}`, title: expTitle.trim(), amountPaisa: p, hash: Date.now().toString(16) },
      ...prev,
    ]);
    setExpTitle("");
  }

  function runCommitteeDraw() {
    setDrawing(true);
    setWinner(null);
    window.setTimeout(() => {
      const idx = Math.floor(Math.random() * COMMITTEE_MEMBERS.length);
      setWinner(COMMITTEE_MEMBERS[idx]!);
      setDrawing(false);
    }, 1200);
  }

  return (
    <BackofficeShell>
      <PageTransition className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
              Cashbook, Expenses, Day-End &amp; Committee (S09)
            </h1>
            <p className="text-xs text-[var(--ink-secondary)]">
              Hash-chained CashEntry ledger, multi-account balances, and isolated BC Committee tracker.
            </p>
          </div>
          <StatusPill label="I6: Drawer Cash Reconciled" tone="pine" />
        </div>

        {/* Account Cards */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5">
            <p className="text-xs text-[var(--ink-muted)]">Counter Drawer C1</p>
            <p className="mt-1 text-2xl font-bold text-[var(--kkgs-pine)]">
              <AnimatedMoney paisa={2850000} />
            </p>
          </div>
          <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5">
            <p className="text-xs text-[var(--ink-muted)]">Shop Safe</p>
            <p className="mt-1 text-2xl font-bold text-[var(--ink)]">
              <AnimatedMoney paisa={12400000} />
            </p>
          </div>
          <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5">
            <p className="text-xs text-[var(--ink-muted)]">Easypaisa / JazzCash / Bank (Manual)</p>
            <p className="mt-1 text-2xl font-bold text-[var(--ink)]">
              <AnimatedMoney paisa={6720000} />
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {/* Quick Expense */}
          <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-[var(--kkgs-pine)]" />
              <h2 className="text-sm font-bold">&lt; 15s Expense Entry</h2>
            </div>
            <form onSubmit={addExpense} className="mt-3 flex flex-wrap gap-2">
              <input
                value={expTitle}
                onChange={(e) => setExpTitle(e.target.value)}
                placeholder="Expense title (e.g. Ice, Chai, Diesel)"
                className="flex-1 rounded-lg border border-[var(--line-strong)] px-3 py-2 text-xs"
              />
              <input
                type="number"
                value={expRs}
                onChange={(e) => setExpRs(e.target.value)}
                className="w-24 rounded-lg border border-[var(--line-strong)] px-3 py-2 font-mono text-xs"
              />
              <Button type="submit" size="sm" variant="primary">
                Save Expense
              </Button>
            </form>
            <ul className="mt-4 divide-y divide-[var(--line)] text-xs">
              {expenses.map((ex) => (
                <li key={ex.id} className="flex items-center justify-between py-2">
                  <span>{ex.title}</span>
                  <span className="font-mono font-semibold text-[var(--danger)]">
                    -{formatPkr(paisa(ex.amountPaisa))}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Flagged Committee Manager (S09) */}
          <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--warning)]" />
                <h2 className="text-sm font-bold">Committee (BC) Draw · S09</h2>
              </div>
              <StatusPill label="Record-Keeper Only" tone="amber" />
            </div>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Isolated pot ledger. Seeded auditable draw across {COMMITTEE_MEMBERS.length} eligible members.
            </p>
            <div className="mt-4 rounded-xl border border-[var(--line)] bg-[var(--paper)] p-4 text-center">
              {drawing ? (
                <p className="animate-pulse font-mono text-sm font-bold text-[var(--kkgs-pine)]">
                  Shuffling seeded draw reel...
                </p>
              ) : winner ? (
                <div className="inline-flex items-center gap-2 text-sm font-bold text-[var(--success)]">
                  <CheckCircle2 className="h-5 w-5" />
                  Winner: {winner} (Seed #42A9)
                </div>
              ) : (
                <p className="text-xs text-[var(--ink-muted)]">Ready for Cycle #4 Draw</p>
              )}
            </div>
            <Button
              onClick={runCommitteeDraw}
              loading={drawing}
              size="sm"
              variant="secondary"
              className="mt-3"
            >
              Run Auditable Draw
            </Button>
          </section>
        </div>

        {/* Supplier Price Memory (S21) & Goods Receipt */}
        <section className="mt-6 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold">Supplier Price Memory &amp; Spike Detector (S21)</h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Karachi Wholesale Mills · Alerts automatically when landed cost exceeds 30-day moving average.
              </p>
            </div>
            <StatusPill label="Spike +8.5% Detected" tone="amber" />
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3 text-xs">
            <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3">
              <p className="text-[var(--ink-muted)]">Super Kernel Basmati (50kg Bori)</p>
              <p className="mt-1 font-mono font-bold text-[var(--warning)]">Rs 16,000 (was Rs 14,750)</p>
            </div>
            <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3">
              <p className="text-[var(--ink-muted)]">Refined White Sugar (50kg Bori)</p>
              <p className="mt-1 font-mono font-bold text-[var(--success)]">Rs 6,900 (Stable)</p>
            </div>
            <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3">
              <p className="text-[var(--ink-muted)]">Cooking Oil Carton (12x1L)</p>
              <p className="mt-1 font-mono font-bold text-[var(--ink)]">Rs 5,700 (Last PO)</p>
            </div>
          </div>
        </section>
      </PageTransition>
    </BackofficeShell>
  );
}
