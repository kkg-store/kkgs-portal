"use client";

import { use } from "react";
import { Printer } from "lucide-react";
import { AsciiArt, Button, RubberStampSlam, StatusPill } from "@dukaan/ui";
import { ASCII_ART } from "@dukaan/tokens/ascii";

export default function DigitalReceiptPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);

  return (
    <main className="mx-auto max-w-md px-4 py-10 print:max-w-[80mm] print:p-0">
      <div className="rounded-2xl border border-[var(--line-strong)] bg-[var(--surface)] p-6 shadow-[var(--shadow-md)] print:rounded-none print:border-0 print:p-2 print:shadow-none">
        <div className="flex items-center justify-between">
          <StatusPill label="Digital Bill Book (S28)" tone="pine" />
          <RubberStampSlam show label="WASOOL" sublabel="VERIFIED" tone="success" />
        </div>
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-xl font-bold">
          Al-Noor Karyana &amp; General Store
        </h1>
        <p className="font-mono text-xs text-[var(--ink-muted)]">
          Receipt #{token} · Device C1
        </p>

        <div className="my-4 border-y border-dashed border-[var(--line-strong)] py-3 text-xs space-y-1.5">
          <div className="flex justify-between">
            <span>Super Kernel Basmati (2 kg)</span>
            <span className="font-mono font-semibold">Rs 680</span>
          </div>
          <div className="flex justify-between">
            <span>Cooking Oil Pouch 1L (1 pcs)</span>
            <span className="font-mono font-semibold">Rs 520</span>
          </div>
        </div>

        <div className="flex justify-between text-base font-bold">
          <span>Total Paid</span>
          <span className="font-mono text-[var(--kkgs-pine)]">Rs 1,200</span>
        </div>

        <div className="mt-5 flex justify-center">
          <AsciiArt lines={ASCII_ART["ledger-mark"]} label="Verified Ledger Seal" />
        </div>

        <div className="no-print mt-6 flex justify-center">
          <Button variant="secondary" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print 80mm / A5 Copy
          </Button>
        </div>
      </div>
    </main>
  );
}
