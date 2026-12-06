"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, MapPin, ShieldCheck, Truck } from "lucide-react";
import { AnimatedMoney, Button, StatusPill } from "@dukaan/ui";

export default function RiderPwaPage() {
  const [onShift, setOnShift] = useState(true);
  const [podCode, setPodCode] = useState("");
  const [delivered, setDelivered] = useState(false);
  const [codCollected, setCodCollected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function verifyPod() {
    if (podCode.trim() === "4821") {
      setError(null);
      setDelivered(true);
      setCodCollected(true);
    } else {
      setError("Invalid 4-digit POD code. Demo code: 4821");
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-6">
      <div className="flex items-center justify-between">
        <Link href="/app" className="text-xs font-semibold text-[var(--kkgs-pine)]">
          &larr; Backoffice
        </Link>
        <button
          type="button"
          onClick={() => setOnShift((s) => !s)}
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            onShift
              ? "bg-[var(--success-bg)] text-[var(--success)]"
              : "bg-[var(--muted-bg)] text-[var(--ink-muted)]"
          }`}
        >
          {onShift ? "ON SHIFT · Zeeshan" : "OFF SHIFT"}
        </button>
      </div>

      <h1 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold">
        Rider Dispatch (/rider)
      </h1>
      <p className="text-xs text-[var(--ink-secondary)]">
        One-handed 52px sunlit UI · S16 Proof-of-Delivery &amp; S34 Earnings Mirror
      </p>

      {/* Active Task Card */}
      <div className="mt-5 rounded-2xl border border-[var(--line-strong)] bg-[var(--surface)] p-5 shadow-[var(--shadow-md)]">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-bold text-[var(--kkgs-pine)]">
            TASK #ORD-1043
          </span>
          <StatusPill
            label={delivered ? "DELIVERED" : "OUT FOR DELIVERY"}
            tone={delivered ? "pine" : "amber"}
          />
        </div>
        <h2 className="mt-2 text-lg font-bold">Bilal Ahmed</h2>
        <p className="mt-1 flex items-center gap-1 text-xs text-[var(--ink-secondary)]">
          <MapPin className="h-3.5 w-3.5" /> House 14, Block B, Gulshan-e-Iqbal
        </p>

        <div className="mt-4 rounded-xl bg-[var(--paper)] p-3 text-xs">
          <div className="flex justify-between">
            <span>COD to Collect</span>
            <span className="font-mono text-base font-bold text-[var(--kkgs-pine)]">
              Rs 1,450
            </span>
          </div>
        </div>

        {!delivered ? (
          <div className="mt-4 space-y-3">
            <label className="block text-xs font-medium text-[var(--ink-secondary)]">
              Enter Customer 4-Digit POD Code (demo: <span className="font-mono">4821</span>)
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={podCode}
              onChange={(e) => setPodCode(e.target.value)}
              placeholder="4821"
              className="h-[52px] w-full rounded-xl border border-[var(--line-strong)] text-center font-mono text-xl font-bold tracking-widest"
            />
            {error ? <p className="text-xs text-[var(--danger)]">{error}</p> : null}
            <Button
              variant="primary"
              size="lg"
              onClick={verifyPod}
              className="h-[52px] w-full"
            >
              <ShieldCheck className="h-5 w-5" />
              Verify POD &amp; Collect COD
            </Button>
          </div>
        ) : (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-[var(--success-bg)] p-3 text-xs font-semibold text-[var(--success)]">
            <CheckCircle2 className="h-5 w-5" />
            Delivered &amp; Rs 1,450 COD logged to Rider Cash Handover (S15).
          </div>
        )}
      </div>

      {/* S34 Rider Earnings Mirror */}
      <div className="mt-5 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Truck className="h-4 w-4 text-[var(--kkgs-pine)]" />
            Today&apos;s Earnings (S34)
          </div>
          <AnimatedMoney
            paisa={codCollected ? 120000 : 105000}
            className="text-lg font-bold text-[var(--kkgs-pine)]"
          />
        </div>
        <p className="mt-1 text-xs text-[var(--ink-muted)]">
          {codCollected ? "8 deliveries completed (Rs 150/drop)" : "7 deliveries completed (Rs 150/drop)"}
        </p>
      </div>
    </main>
  );
}
