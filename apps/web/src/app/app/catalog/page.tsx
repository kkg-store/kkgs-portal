"use client";

import { useState } from "react";
import { Plus, QrCode } from "lucide-react";
import { Button, PageTransition, StatusPill } from "@dukaan/ui";
import { formatPkr, paisa } from "@dukaan/domain";
import { BackofficeShell } from "../../../components/BackofficeShell";
import { SAMPLE_ITEMS, type SeedItem } from "../../../lib/store/demoSeed";

export default function CatalogPage() {
  const [items, setItems] = useState<SeedItem[]>(SAMPLE_ITEMS);
  const [newName, setNewName] = useState("");
  const [newPriceRs, setNewPriceRs] = useState("250");
  const [newUnit, setNewUnit] = useState<"kg" | "pcs" | "L">("pcs");
  const [showQrModal, setShowQrModal] = useState<SeedItem | null>(null);

  function quickAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    const pricePaisa = Math.round(Number(newPriceRs || "0") * 100);
    setItems((prev) => [
      {
        id: `item-${Date.now()}`,
        sku: `NEW-${prev.length + 1}`,
        barcode: `8961001009${prev.length + 10}`,
        name: newName.trim(),
        nameUr: newName.trim(),
        category: "General",
        unitPricePaisa: pricePaisa,
        costPricePaisa: Math.round(pricePaisa * 0.85),
        baseUnit: newUnit,
        stockThousandths: 10000,
        reorderPointThousandths: 5000,
        isLoose: newUnit === "kg",
        isFavorite: false,
      },
      ...prev,
    ]);
    setNewName("");
  }

  return (
    <BackofficeShell>
      <PageTransition className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
              Catalog, Local Units &amp; Shelf Labels
            </h1>
            <p className="text-xs text-[var(--ink-secondary)]">
              Multi-pack items, loose-weight math, and versioned Shelf QR labels (S06).
            </p>
          </div>
          <StatusPill label={`${items.length} Active SKUs`} tone="pine" />
        </div>

        {/* Quick Add */}
        <form
          onSubmit={quickAdd}
          className="mt-6 flex flex-wrap items-end gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]"
        >
          <div className="min-w-[200px] flex-1">
            <label className="block text-xs font-medium text-[var(--ink-muted)]">
              Quick Add Item Name
            </label>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Shan Biryani Masala 50g"
              className="mt-1 w-full rounded-lg border border-[var(--line-strong)] px-3 py-2 text-xs"
            />
          </div>
          <div className="w-32">
            <label className="block text-xs font-medium text-[var(--ink-muted)]">
              Price (Rs)
            </label>
            <input
              type="number"
              value={newPriceRs}
              onChange={(e) => setNewPriceRs(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--line-strong)] px-3 py-2 font-mono text-xs"
            />
          </div>
          <div className="w-24">
            <label className="block text-xs font-medium text-[var(--ink-muted)]">
              Unit
            </label>
            <select
              value={newUnit}
              onChange={(e) => setNewUnit(e.target.value as "kg" | "pcs" | "L")}
              className="mt-1 w-full rounded-lg border border-[var(--line-strong)] px-2 py-2 text-xs"
            >
              <option value="pcs">pcs</option>
              <option value="kg">kg</option>
              <option value="L">L</option>
            </select>
          </div>
          <Button type="submit" variant="primary" size="sm">
            <Plus className="h-4 w-4" />
            Quick Add
          </Button>
        </form>

        {/* Catalog Table */}
        <div className="mt-6 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--line)] bg-[var(--paper)] text-[var(--ink-muted)]">
              <tr>
                <th className="px-4 py-3">SKU / Barcode</th>
                <th className="px-4 py-3">Item Name (EN / UR)</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Shelf QR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-[var(--paper)]/60">
                  <td className="px-4 py-3 font-mono text-[var(--ink-muted)]">
                    <div>{item.sku}</div>
                    <div className="text-[10px]">{item.barcode}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[var(--ink)]">{item.name}</div>
                    <div className="text-[11px] text-[var(--ink-muted)]">{item.nameUr}</div>
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-[var(--kkgs-pine)]">
                    {formatPkr(paisa(item.unitPricePaisa))} / {item.baseUnit}
                  </td>
                  <td className="px-4 py-3 font-mono">
                    {item.stockThousandths / 1000} {item.baseUnit}
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setShowQrModal(item)}
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      Label
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Shelf QR Label Modal (S06) */}
        {showQrModal ? (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2C423F]/30 p-4"
            onClick={() => setShowQrModal(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-xl border-2 border-[var(--kkgs-pine)] bg-[var(--surface)] p-6 text-center shadow-[var(--shadow-lg)]"
            >
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                Shelf QR Label · 40x30mm
              </p>
              <h3 className="mt-2 text-lg font-bold">{showQrModal.name}</h3>
              <p className="font-mono text-2xl font-bold text-[var(--kkgs-pine)]">
                {formatPkr(paisa(showQrModal.unitPricePaisa))} / {showQrModal.baseUnit}
              </p>
              <div className="mx-auto my-4 flex h-24 w-24 items-center justify-center border-2 border-dashed border-[var(--kkgs-pine)] bg-[var(--paper)] font-mono text-[10px]">
                QR:{showQrModal.sku}
              </div>
              <Button variant="primary" size="sm" onClick={() => window.print()}>
                Print Shelf Label
              </Button>
            </div>
          </div>
        ) : null}
      </PageTransition>
    </BackofficeShell>
  );
}
