"use client";

import { useState } from "react";
import { Boxes, RefreshCw } from "lucide-react";
import { Button, PageTransition, StatusPill } from "@dukaan/ui";
import { BackofficeShell } from "../../../components/BackofficeShell";
import { SAMPLE_ITEMS } from "../../../lib/store/demoSeed";

export default function InventoryPage() {
  const [boriCount, setBoriCount] = useState(1);
  const [repackedPacks, setRepackedPacks] = useState(0);
  const [clearanceIds, setClearanceIds] = useState<Record<string, boolean>>({});

  return (
    <BackofficeShell>
      <PageTransition className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
              Inventory, FEFO Batches &amp; Repacking
            </h1>
            <p className="text-xs text-[var(--ink-secondary)]">
              Append-only StockMovement ledger, expiry alerts, bori-to-pack conversion &amp; Dead-Stock Radar (S32).
            </p>
          </div>
          <StatusPill label="I2: StockLevel === SUM(StockMovement)" tone="pine" />
        </div>

        {/* Repack Simulator */}
        <div className="mt-6 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Boxes className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <div>
                <h2 className="text-sm font-bold">Bori-to-Pack Repacking</h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  Convert 50kg Rice Bori into 1kg retail packs with wastage cost spread.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                value={boriCount}
                onChange={(e) => setBoriCount(Math.max(1, Number(e.target.value)))}
                className="w-16 rounded-lg border border-[var(--line-strong)] px-2 py-1.5 font-mono text-xs"
              />
              <Button
                size="sm"
                variant="primary"
                onClick={() => setRepackedPacks((p) => p + boriCount * 49)}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Repack ({boriCount * 49} packs)
              </Button>
            </div>
          </div>
          {repackedPacks > 0 ? (
            <p className="mt-2 text-xs font-medium text-[var(--success)]">
              Repacked {repackedPacks} x 1kg packs into retail stock (2% wastage accounted).
            </p>
          ) : null}
        </div>

        {/* Stock & FEFO Table */}
        <div className="mt-6 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--line)] bg-[var(--paper)] text-[var(--ink-muted)]">
              <tr>
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">On Hand</th>
                <th className="px-4 py-3">Reorder Point</th>
                <th className="px-4 py-3">FEFO Expiry</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {SAMPLE_ITEMS.map((item) => {
                const isLow = item.stockThousandths <= item.reorderPointThousandths;
                const onClearance = Boolean(clearanceIds[item.id]);
                return (
                  <tr key={item.id}>
                    <td className="px-4 py-3 font-medium">{item.name}</td>
                    <td className="px-4 py-3 font-mono font-semibold">
                      {item.stockThousandths / 1000} {item.baseUnit}
                    </td>
                    <td className="px-4 py-3 font-mono text-[var(--ink-muted)]">
                      {item.reorderPointThousandths / 1000} {item.baseUnit}
                    </td>
                    <td className="px-4 py-3 font-mono">
                      {item.expiryDate ?? "Non-perishable"}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill
                        label={onClearance ? "10% CLEARANCE" : isLow ? "LOW STOCK" : "HEALTHY"}
                        tone={onClearance ? "amber" : isLow ? "amber" : "pine"}
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {item.expiryDate ? (
                        <Button
                          size="sm"
                          variant={onClearance ? "ghost" : "secondary"}
                          onClick={() =>
                            setClearanceIds((prev) => ({
                              ...prev,
                              [item.id]: !prev[item.id],
                            }))
                          }
                        >
                          {onClearance ? "Clearance Active" : "Mark 10% Clearance"}
                        </Button>
                      ) : (
                        <span className="text-[11px] text-[var(--ink-muted)]">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </PageTransition>
    </BackofficeShell>
  );
}
