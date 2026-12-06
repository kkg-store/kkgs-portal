"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, PauseCircle, ShieldAlert } from "lucide-react";
import { AnimatedMoney, Button, ShopCnicCard, StatusPill } from "@dukaan/ui";

export default function CustomerPortalPage() {
  const [confirmed, setConfirmed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [disputeMsg, setDisputeMsg] = useState<string | null>(null);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/s/al-noor" className="text-xs font-semibold text-[var(--kkgs-pine)]">
            &larr; Back to Storefront
          </Link>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold">
            Customer Portal (/me)
          </h1>
          <p className="text-xs text-[var(--ink-secondary)]">
            Tariq Mahmood · Verified Account Mirror
          </p>
        </div>
        <Link href="/me/work" className="text-xs font-medium text-[var(--kkgs-pine)] underline">
          Staff Work App (/me/work)
        </Link>
      </div>

      {/* Digital Customer CNIC Card */}
      <section className="mt-6">
        <ShopCnicCard
          role="CUSTOMER"
          holderName="Tariq Mahmood"
          subtitle="Verified Khata & Rashan Member"
          idNumber="42109-5541902-1"
        />
      </section>

      {/* Hisaab Ka Aaina (S14) */}
      <section className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <StatusPill label="Hisaab Ka Aaina · S14 Khata Mirror" tone="pine" />
            <p className="mt-2 text-xs text-[var(--ink-muted)]">
              Verified SHA-256 Ledger Balance
            </p>
            <p className="text-3xl font-bold text-[var(--kkgs-pine)]">
              <AnimatedMoney paisa={450000} />
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={confirmed ? "secondary" : "primary"}
              onClick={() => setConfirmed(true)}
            >
              <Check className="h-3.5 w-3.5" />
              {confirmed ? "Balance Confirmed" : "Confirm Balance"}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setDisputeMsg("Dispute logged (3-day SLA). Reminders paused.")}
            >
              <ShieldAlert className="h-3.5 w-3.5" /> Dispute
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setPaused((p) => !p)}
            >
              <PauseCircle className="h-3.5 w-3.5" />
              {paused ? "Khata Paused (S24)" : "Pause Khata (S24)"}
            </Button>
          </div>
        </div>
        {disputeMsg ? (
          <p className="mt-3 rounded-lg bg-[var(--warning-bg)] px-3 py-2 text-xs text-[var(--warning)]">
            {disputeMsg}
          </p>
        ) : null}
      </section>

      {/* Rashan List (S01) & Household (S25) */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <h2 className="text-sm font-bold">Monthly Rashan List (S01)</h2>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Scheduled 1st of month · 1-tap approval before dispatch
          </p>
          <ul className="mt-3 space-y-1.5 text-xs">
            <li className="flex justify-between">
              <span>Super Kernel Basmati (5 kg)</span>
              <span className="font-mono">Rs 1,700</span>
            </li>
            <li className="flex justify-between">
              <span>Chakki Atta 10kg Bag (1 pcs)</span>
              <span className="font-mono">Rs 1,450</span>
            </li>
          </ul>
        </section>

        <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <h2 className="text-sm font-bold">Household Permissions (S25)</h2>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Family member monthly spend cap: Rs 5,000
          </p>
          <div className="mt-3 rounded-lg bg-[var(--paper)] p-3 text-xs">
            <p className="font-semibold">Hamza (Son) · Cap Rs 2,000</p>
            <p className="text-[var(--ink-muted)]">Allowed: Groceries &amp; Dairy only</p>
          </div>
        </section>
      </div>
    </main>
  );
}
