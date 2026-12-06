"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BatteryCharging, Lock, Mic, PauseCircle, Printer, Search, Trash2, UserPlus } from "lucide-react";
import { computePosTotals, formatPkr, formatQty, paisa, parseWhatsappOrderMessage } from "@dukaan/domain";
import {
  AnimatedMoney,
  Button,
  CashDrawerCoinCascade,
  LanguageSwitcher,
  SyncPill,
  useMotion,
  type SyncStatus,
} from "@dukaan/ui";
import { SAMPLE_ITEMS, SAMPLE_PARTIES, SAMPLE_SHOP } from "../../lib/store/demoSeed";
import { printThermalEscPos } from "../../lib/print/thermalPrinter";
import {
  enqueueOfflineMutation,
  listHeldCarts,
  listPendingMutations,
  markMutationSynced,
  saveHeldCart,
  type HeldCart,
} from "../../lib/offline/db";

interface CartLine {
  itemId: string;
  name: string;
  qtyThousandths: number;
  unitPricePaisa: number;
  unit: string;
}

export default function CounterPosPage() {
  const { userPreference, setUserPreference } = useMotion();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [query, setQuery] = useState("");
  const [cashRupees, setCashRupees] = useState("0");
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [looseMode, setLooseMode] = useState<"WEIGHT" | "AMOUNT">("WEIGHT");
  const [looseAmountRs, setLooseAmountRs] = useState("250");
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("SYNCED");
  const [heldCarts, setHeldCarts] = useState<HeldCart[]>([]);
  const [receiptToken, setReceiptToken] = useState<string | null>(null);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const [coinTick, setCoinTick] = useState(0);
  const scanRef = useRef<HTMLInputElement | null>(null);

  const loadShedding = userPreference === "REDUCED";

  function applyVoiceCommand(transcript: string) {
    setVoiceNote(`Heard: "${transcript}"`);
    const parsed = parseWhatsappOrderMessage(
      transcript,
      SAMPLE_ITEMS.map((i) => ({
        id: i.id,
        name: i.name,
        nameUr: i.nameUr,
        baseUnit: i.baseUnit,
        aliases: [i.id, i.sku],
      }))
    );
    for (const p of parsed) {
      if (p.matchedItemId) {
        const found = SAMPLE_ITEMS.find((i) => i.id === p.matchedItemId);
        if (found) addItem(found, p.qtyThousandths);
      }
    }
  }

  function startVoiceListen() {
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        start: () => void;
      };
    };
    const Rec = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Rec) {
      applyVoiceCommand("2 kg basmati, 1 pao sugar");
      return;
    }
    const rec = new Rec();
    rec.lang = "en-PK";
    rec.onresult = (e) => {
      const txt = e.results[0]?.[0]?.transcript ?? "";
      if (txt) applyVoiceCommand(txt);
    };
    rec.start();
  }

  useEffect(() => {
    listHeldCarts().then(setHeldCarts);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "F2") {
        e.preventDefault();
        setCustomerId((c) => (c ? null : SAMPLE_PARTIES[0]!.id));
      } else if (e.key === "F3") {
        e.preventDefault();
        handleHoldCart();
      } else if (e.key === "F1") {
        e.preventDefault();
        scanRef.current?.focus();
      } else if (e.key === "F9" && lines.length > 0) {
        e.preventDefault();
        setCashRupees(String(Math.ceil(Number(totals.netTotalPaisa) / 100)));
        handleCheckout();
      } else if (e.key === "F10" && lines.length > 0) {
        e.preventDefault();
        setCashRupees("0");
        handleCheckout();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const cashTenderedPaisa = paisa(Math.max(0, Math.round(Number(cashRupees || "0") * 100)));
  const totals = computePosTotals(
    lines.map((l) => ({
      itemId: l.itemId,
      qtyThousandths: l.qtyThousandths,
      unitPricePaisa: paisa(l.unitPricePaisa),
    })),
    cashTenderedPaisa
  );

  const filteredItems = SAMPLE_ITEMS.filter(
    (i) =>
      i.name.toLowerCase().includes(query.toLowerCase()) ||
      i.sku.toLowerCase().includes(query.toLowerCase()) ||
      i.barcode.includes(query)
  );

  function addItem(item: (typeof SAMPLE_ITEMS)[number], overrideQtyThousandths?: number) {
    setReceiptToken(null);
    let qty = overrideQtyThousandths ?? 1000;
    if (!overrideQtyThousandths && item.isLoose && looseMode === "AMOUNT") {
      const targetPaisa = Math.round(Number(looseAmountRs || "0") * 100);
      if (targetPaisa > 0 && item.unitPricePaisa > 0) {
        qty = Math.max(1, Math.round((targetPaisa * 1000) / item.unitPricePaisa));
      }
    }

    setLines((prev) => {
      const existing = prev.find((l) => l.itemId === item.id);
      if (existing) {
        return prev.map((l) =>
          l.itemId === item.id
            ? { ...l, qtyThousandths: l.qtyThousandths + qty }
            : l
        );
      }
      return [
        ...prev,
        {
          itemId: item.id,
          name: item.name,
          qtyThousandths: qty,
          unitPricePaisa: item.unitPricePaisa,
          unit: item.baseUnit,
        },
      ];
    });
  }

  function handleBarcodeOrShorthand(e: React.FormEvent) {
    e.preventDefault();
    const raw = query.trim();
    if (!raw) return;
    const shorthand = raw.match(/^(\d+)\*(.+)$/);
    const mult = shorthand ? Number(shorthand[1]) : 1;
    const term = (shorthand ? shorthand[2] : raw)!.trim().toLowerCase();
    const found = SAMPLE_ITEMS.find(
      (i) =>
        i.barcode === term ||
        i.sku.toLowerCase() === term ||
        i.id === term ||
        i.name.toLowerCase().includes(term)
    );
    if (found) {
      addItem(found, mult * 1000);
      setQuery("");
    }
  }

  async function handleHoldCart() {
    if (lines.length === 0) return;
    const cart: HeldCart = {
      id: `hold-${Date.now()}`,
      label: `Hold #${heldCarts.length + 1}`,
      lines,
      customerId: customerId ?? undefined,
      createdAt: Date.now(),
    };
    await saveHeldCart(cart);
    setHeldCarts((prev) => [cart, ...prev]);
    setLines([]);
  }

  async function handleCheckout() {
    if (lines.length === 0) return;
    const idempotencyKey = `pos-${Date.now()}`;
    const payload = {
      idempotencyKey,
      customerId,
      lines: lines.map((l) => ({
        itemId: l.itemId,
        qtyThousandths: l.qtyThousandths,
        unitPricePaisa: l.unitPricePaisa,
      })),
      cashTenderedPaisa: Number(cashTenderedPaisa),
    };

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setSyncStatus("OFFLINE");
      await enqueueOfflineMutation({
        idempotencyKey,
        kind: "POS_CHECKOUT",
        payload,
        status: "PENDING",
        createdAt: Date.now(),
      });
      setReceiptToken(`OFFLINE-${Date.now().toString().slice(-6)}`);
      setLines([]);
      setCashRupees("0");
      return;
    }

    setSyncStatus("SYNCING");
    const res = await fetch("/api/pos/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as {
      ok: boolean;
      data?: { receiptNumber: string };
    };
    if (json.ok && json.data) {
      setReceiptToken(json.data.receiptNumber);
      setLines([]);
      setCashRupees("0");
      setSyncStatus("SYNCED");
    }
  }

  async function syncPendingOffline() {
    const pending = await listPendingMutations();
    if (pending.length === 0) {
      setSyncStatus("SYNCED");
      return;
    }
    setSyncStatus("SYNCING");
    await fetch("/api/sync/batch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mutations: pending }),
    });
    for (const m of pending) {
      await markMutationSynced(m.idempotencyKey);
    }
    setSyncStatus("SYNCED");
  }

  const attachedParty = SAMPLE_PARTIES.find((p) => p.id === customerId);

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      {/* Counter Top Bar */}
      <header className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--surface)] px-4 py-2.5">
        <div className="flex items-center gap-3">
          <Link href="/app" className="text-sm font-bold text-[var(--kkgs-pine)]">
            &larr; Backoffice
          </Link>
          <span className="font-mono text-xs text-[var(--ink-muted)]">Device C1</span>
          <button type="button" onClick={syncPendingOffline}>
            <SyncPill status={syncStatus} />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setUserPreference(loadShedding ? "SYSTEM" : "REDUCED")}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-medium ${
              loadShedding
                ? "border-[var(--warning)] bg-[var(--warning-bg)] text-[var(--warning)]"
                : "border-[var(--line)] hover:bg-[var(--paper)]"
            }`}
          >
            <BatteryCharging className="h-3.5 w-3.5" />
            {loadShedding ? "UPS Saver ON (S08)" : "Load-Shedding (S08)"}
          </button>
          <Link
            href="/counter/drawer"
            className="rounded-lg border border-[var(--line)] px-2.5 py-1.5 font-medium hover:bg-[var(--paper)]"
          >
            Drawer
          </Link>
          <Link
            href="/counter/queue"
            className="rounded-lg border border-[var(--line)] px-2.5 py-1.5 font-medium hover:bg-[var(--paper)]"
          >
            Queue (S07)
          </Link>
          <Link
            href="/counter/lock"
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--line-strong)] px-2.5 py-1.5 font-medium hover:bg-[var(--accent-soft)]"
          >
            <Lock className="h-3.5 w-3.5" /> Lock
          </Link>
          <LanguageSwitcher />
        </div>
      </header>

      {/* 2-Pane Full-Bleed POS */}
      <div className="mx-auto grid max-w-7xl gap-4 p-4 lg:grid-cols-12">
        {/* Left: Scan + Loose Mode + Catalog Grid */}
        <section className="space-y-4 lg:col-span-7">
          <form onSubmit={handleBarcodeOrShorthand} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute start-3 top-3 h-4 w-4 text-[var(--ink-muted)]" />
              <input
                ref={scanRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Scan barcode, type name, or shorthand 12*eggs (F1)"
                className="w-full rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] py-2.5 pe-3 ps-9 text-sm outline-none focus:border-[var(--kkgs-pine)]"
              />
            </div>
            <Button type="submit" variant="primary" size="md">
              Add
            </Button>
            <Button type="button" variant="secondary" size="md" onClick={startVoiceListen}>
              <Mic className="h-4 w-4 text-[var(--brass-light)]" />
              Voice (S13)
            </Button>
          </form>

          {/* Voice-First Quick Chips (S13) */}
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="font-semibold text-[var(--ink-muted)]">Voice S13:</span>
            {["2 kg basmati", "1 pao sugar", "1 dozen eggs"].map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => applyVoiceCommand(cmd)}
                className="rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 py-0.5 text-[var(--ink-secondary)] hover:border-[var(--kkgs-pine)]"
              >
                &ldquo;{cmd}&rdquo;
              </button>
            ))}
            {voiceNote ? (
              <span className="font-mono text-[var(--success)]">{voiceNote}</span>
            ) : null}
          </div>

          {/* Loose-Weight vs Rs ka maal Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[var(--ink-secondary)]">Loose Items:</span>
              <button
                type="button"
                onClick={() => setLooseMode("WEIGHT")}
                className={`rounded-lg px-2.5 py-1 font-medium ${
                  looseMode === "WEIGHT"
                    ? "bg-[var(--kkgs-pine)] text-white"
                    : "bg-[var(--paper)] text-[var(--ink-secondary)]"
                }`}
              >
                By Weight (1 kg)
              </button>
              <button
                type="button"
                onClick={() => setLooseMode("AMOUNT")}
                className={`rounded-lg px-2.5 py-1 font-medium ${
                  looseMode === "AMOUNT"
                    ? "bg-[var(--kkgs-pine)] text-white"
                    : "bg-[var(--paper)] text-[var(--ink-secondary)]"
                }`}
              >
                By Amount (Rs ka maal)
              </button>
            </div>
            {looseMode === "AMOUNT" ? (
              <div className="flex items-center gap-1.5">
                <span>Rs</span>
                <input
                  type="number"
                  value={looseAmountRs}
                  onChange={(e) => setLooseAmountRs(e.target.value)}
                  className="w-20 rounded border border-[var(--line-strong)] px-2 py-1 font-mono"
                />
              </div>
            ) : null}
          </div>

          {/* Item Tiles */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {filteredItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => addItem(item)}
                className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3.5 text-start shadow-[var(--shadow-sm)] transition-colors hover:border-[var(--kkgs-pine)] active:scale-[0.98]"
              >
                <div className="flex items-center justify-between text-[10px] font-mono text-[var(--ink-muted)]">
                  <span>{item.sku}</span>
                  <span>{item.isLoose ? "LOOSE" : "PACK"}</span>
                </div>
                <div className="mt-1 line-clamp-2 text-sm font-semibold text-[var(--ink)]">
                  {item.name}
                </div>
                <div className="mt-2 font-mono text-xs font-bold text-[var(--kkgs-pine)]">
                  {formatPkr(paisa(item.unitPricePaisa))} / {item.baseUnit}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Right: Active Cart & Payment */}
        <section className="flex flex-col rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)] lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
            <h1 className="font-[family-name:var(--font-display)] text-lg font-bold">
              Active Bill
            </h1>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setCustomerId((c) => (c ? null : SAMPLE_PARTIES[0]!.id))
                }
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--line-strong)] px-2.5 py-1 text-xs font-medium hover:bg-[var(--accent-soft)]"
              >
                <UserPlus className="h-3.5 w-3.5" />
                {attachedParty ? attachedParty.name : "Attach (F2)"}
              </button>
              <button
                type="button"
                onClick={handleHoldCart}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] px-2.5 py-1 text-xs font-medium hover:bg-[var(--paper)]"
              >
                <PauseCircle className="h-3.5 w-3.5" /> Hold (F3)
              </button>
            </div>
          </div>

          {heldCarts.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {heldCarts.map((hc) => (
                <button
                  key={hc.id}
                  type="button"
                  onClick={() => {
                    setLines(hc.lines);
                    setHeldCarts((prev) => prev.filter((x) => x.id !== hc.id));
                  }}
                  className="rounded bg-[var(--warning-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--warning)]"
                >
                  Resume {hc.label} ({hc.lines.length})
                </button>
              ))}
            </div>
          ) : null}

          <div className="my-4 flex-1 space-y-2 overflow-y-auto">
            {lines.length === 0 ? (
              <p className="py-10 text-center text-xs text-[var(--ink-muted)]">
                Cart is empty. Scan barcode or tap an item to start.
              </p>
            ) : (
              lines.map((l) => (
                <div
                  key={l.itemId}
                  className="flex items-center justify-between rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[var(--ink)]">{l.name}</p>
                    <p className="font-mono text-[var(--ink-muted)]">
                      {formatQty(l.qtyThousandths, l.unit)} ×{" "}
                      {formatPkr(paisa(l.unitPricePaisa))}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[var(--kkgs-pine)]">
                      {formatPkr(
                        paisa(Math.round((l.qtyThousandths * l.unitPricePaisa) / 1000))
                      )}
                    </span>
                    <button
                      type="button"
                      aria-label="Remove item"
                      onClick={() =>
                        setLines((prev) => prev.filter((x) => x.itemId !== l.itemId))
                      }
                      className="text-[var(--ink-muted)] hover:text-[var(--danger)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Totals & Payment */}
          <div className="space-y-3 border-t border-[var(--line)] pt-4">
            <div className="flex items-center justify-between text-base font-bold">
              <span>Grand Total</span>
              <AnimatedMoney paisa={totals.netTotalPaisa} className="text-xl text-[var(--kkgs-pine)]" />
            </div>

            <div className="grid grid-cols-4 gap-1.5 text-xs">
              <button
                type="button"
                onClick={() =>
                  setCashRupees(String(Math.ceil(Number(totals.netTotalPaisa) / 100)))
                }
                className="rounded border border-[var(--line-strong)] bg-[var(--paper)] py-1.5 font-medium"
              >
                Exact
              </button>
              {[500, 1000, 5000].map((note) => (
                <button
                  key={note}
                  type="button"
                  onClick={() => setCashRupees(String(note))}
                  className="rounded border border-[var(--line-strong)] bg-[var(--paper)] py-1.5 font-mono font-medium"
                >
                  Rs {note}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-3 text-xs">
              <label className="font-medium text-[var(--ink-secondary)]">
                Cash Tendered (Rs)
              </label>
              <input
                type="number"
                value={cashRupees}
                onChange={(e) => setCashRupees(e.target.value)}
                className="w-28 rounded-lg border border-[var(--line-strong)] px-3 py-1.5 text-end font-mono font-semibold"
              />
            </div>

            <div className="flex justify-between text-xs text-[var(--ink-secondary)]">
              <span>Change Due</span>
              <span className="font-mono font-semibold">
                {formatPkr(totals.changeDuePaisa)}
              </span>
            </div>
            <div className="flex justify-between text-xs text-[var(--warning)]">
              <span>Rest on Khata</span>
              <span className="font-mono font-semibold">
                {formatPkr(totals.udhaarPaisa)}
              </span>
            </div>

            <Button
              onClick={() => {
                setCoinTick((t) => t + 1);
                handleCheckout();
              }}
              disabled={lines.length === 0}
              variant="primary"
              size="lg"
              className="w-full"
            >
              Complete Sale (F9 Cash / F10 Khata)
            </Button>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[var(--ink-muted)]">
              <CashDrawerCoinCascade
                triggerKey={coinTick}
                amountLabel={formatPkr(totals.netTotalPaisa)}
              />
              <div className="flex items-center gap-2">
                <span className="font-mono">F1 Scan · F2 Khata · F3 Hold</span>
                <Link href="/counter/board" className="underline text-[var(--kkgs-pine)]">
                  Customer Board
                </Link>
              </div>
            </div>

            {receiptToken ? (
              <div className="flex items-center justify-between rounded-lg border border-[var(--success)]/40 bg-[var(--success-bg)] px-3 py-2 text-xs text-[var(--success)]">
                <span className="font-semibold">Saved · {receiptToken}</span>
                <div className="flex items-center gap-2">
                  <Link href={`/r/${receiptToken}`} className="underline">
                    Digital Receipt
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      printThermalEscPos({
                        shopName: SAMPLE_SHOP.name,
                        receiptNo: receiptToken,
                        dateIso: new Date().toISOString(),
                        items: lines.map((l) => ({
                          name: l.name,
                          qtyLabel: formatQty(l.qtyThousandths, l.unit),
                          amountLabel: formatPkr(
                            paisa(Math.round((l.qtyThousandths * l.unitPricePaisa) / 1000))
                          ),
                        })),
                        totalLabel: formatPkr(totals.netTotalPaisa),
                        paymentLabel: Number(cashRupees) > 0 ? "CASH" : "KHATA",
                      })
                    }
                    aria-label="Print thermal receipt"
                  >
                    <Printer className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
