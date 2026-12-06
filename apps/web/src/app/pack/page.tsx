"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, PackageCheck, RefreshCw } from "lucide-react";
import { Button, StatusPill } from "@dukaan/ui";

export default function PackerQueuePage() {
  const [lines, setLines] = useState([
    { id: "p1", shelf: "Aisle 1 · Shelf B", name: "Super Kernel Basmati (2 kg)", picked: false, substitute: null as string | null },
    { id: "p2", shelf: "Aisle 2 · Shelf A", name: "Cooking Oil Pouch 1L (1 pcs)", picked: false, substitute: null as string | null },
    { id: "p3", shelf: "Aisle 3 · Chiller", name: "Full Cream Milk 1L (2 pcs)", picked: false, substitute: null as string | null },
  ]);
  const [bagCount, setBagCount] = useState(1);
  const [bin, setBin] = useState("Bin B2");
  const [readyMarked, setReadyMarked] = useState(false);

  function togglePick(id: string) {
    setLines((prev) =>
      prev.map((l) => (l.id === id ? { ...l, picked: !l.picked } : l))
    );
  }

  function proposeSub(id: string) {
    setLines((prev) =>
      prev.map((l) =>
        l.id === id
          ? { ...l, substitute: "Proposed 10-min Substitution: Olper's 1L (Same Price)" }
          : l
      )
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/app" className="text-xs font-semibold text-[var(--kkgs-pine)]">
            &larr; Backoffice
          </Link>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold">
            Packer Surface (/pack)
          </h1>
          <p className="text-xs text-[var(--ink-secondary)]">
            Order #ORD-1041 · Shelf-ordered pick list &amp; Substitution Chat (S03)
          </p>
        </div>
        <StatusPill
          label={readyMarked ? "READY FOR DISPATCH" : "PACKING"}
          tone={readyMarked ? "pine" : "amber"}
        />
      </div>

      <div className="mt-6 space-y-3">
        {lines.map((line) => (
          <div
            key={line.id}
            className={`rounded-xl border p-4 shadow-[var(--shadow-sm)] ${
              line.picked
                ? "border-[var(--success)]/40 bg-[var(--success-bg)]/50"
                : "border-[var(--line)] bg-[var(--surface)]"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] text-[var(--ink-muted)]">{line.shelf}</p>
                <p className="font-semibold text-[var(--ink)]">{line.name}</p>
                {line.substitute ? (
                  <p className="mt-1 text-xs font-medium text-[var(--warning)]">
                    {line.substitute}
                  </p>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="ghost" onClick={() => proposeSub(line.id)}>
                  <RefreshCw className="h-3.5 w-3.5" /> Sub (S03)
                </Button>
                <Button
                  size="sm"
                  variant={line.picked ? "secondary" : "primary"}
                  onClick={() => togglePick(line.id)}
                >
                  <Check className="h-3.5 w-3.5" />
                  {line.picked ? "Picked" : "Pick"}
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
        <div className="flex items-center gap-3 text-xs">
          <label className="font-medium">
            Bags:
            <input
              type="number"
              min={1}
              value={bagCount}
              onChange={(e) => setBagCount(Math.max(1, Number(e.target.value)))}
              className="ms-2 w-14 rounded border border-[var(--line-strong)] px-2 py-1 font-mono"
            />
          </label>
          <label className="font-medium">
            Pickup Bin:
            <input
              value={bin}
              onChange={(e) => setBin(e.target.value)}
              className="ms-2 w-24 rounded border border-[var(--line-strong)] px-2 py-1 font-mono"
            />
          </label>
        </div>
        <Button
          variant="primary"
          disabled={readyMarked}
          onClick={() => setReadyMarked(true)}
        >
          <PackageCheck className="h-4 w-4" />
          {readyMarked ? "Marked READY" : "Complete Packing -> READY"}
        </Button>
      </div>
    </main>
  );
}
