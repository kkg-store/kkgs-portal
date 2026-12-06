"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, MessageSquare } from "lucide-react";
import {
  Button,
  MOTION_SPRING,
  PageTransition,
  resolveTransition,
  StatusPill,
  useMotion,
} from "@dukaan/ui";
import {
  formatPkr,
  paisa,
  parseWhatsappOrderMessage,
  type ParsedOrderLine,
} from "@dukaan/domain";
import { BackofficeShell } from "../../../components/BackofficeShell";
import { SAMPLE_ITEMS } from "../../../lib/store/demoSeed";

type OrderStatus = "NEW" | "CONFIRMED" | "PACKING" | "READY" | "OUT_FOR_DELIVERY";

interface KanbanOrder {
  id: string;
  code: string;
  customer: string;
  channel: string;
  totalPaisa: number;
  status: OrderStatus;
}

const COLUMNS: OrderStatus[] = [
  "NEW",
  "CONFIRMED",
  "PACKING",
  "READY",
  "OUT_FOR_DELIVERY",
];

export default function OrdersBoardPage() {
  const { effectiveMode } = useMotion();
  const [orders, setOrders] = useState<KanbanOrder[]>([
    { id: "o1", code: "ORD-1041", customer: "Fatima Bibi", channel: "STOREFRONT", totalPaisa: 184000, status: "NEW" },
    { id: "o2", code: "ORD-1042", customer: "Tariq Mahmood", channel: "WHATSAPP", totalPaisa: 340000, status: "PACKING" },
    { id: "o3", code: "ORD-1043", customer: "Bilal Ahmed", channel: "STOREFRONT", totalPaisa: 145000, status: "OUT_FOR_DELIVERY" },
  ]);

  const [waText, setWaText] = useState("2 kg basmati\n1 pao sugar\n1 dozen eggs");
  const [parsedLines, setParsedLines] = useState<ParsedOrderLine[]>([]);

  function advanceOrder(id: string) {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== id) return o;
        const idx = COLUMNS.indexOf(o.status);
        const next = COLUMNS[Math.min(COLUMNS.length - 1, idx + 1)]!;
        return { ...o, status: next };
      })
    );
  }

  function runWhatsappParser() {
    const res = parseWhatsappOrderMessage(
      waText,
      SAMPLE_ITEMS.map((i) => ({
        id: i.id,
        name: i.name,
        nameUr: i.nameUr,
        baseUnit: i.baseUnit,
        aliases: [i.id, i.sku],
      }))
    );
    setParsedLines(res);
  }

  return (
    <BackofficeShell>
      <PageTransition className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
              Orders Board &amp; WhatsApp Inbox (S26)
            </h1>
            <p className="text-xs text-[var(--ink-secondary)]">
              Unified storefront, WhatsApp, and phone orders with animated Kanban transitions.
            </p>
          </div>
          <StatusPill label={`${orders.length} Active Orders`} tone="pine" />
        </div>

        {/* Kanban Columns */}
        <div className="mt-6 grid gap-3 md:grid-cols-5">
          {COLUMNS.map((col) => (
            <div
              key={col}
              className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3 shadow-[var(--shadow-sm)]"
            >
              <h2 className="mb-3 font-mono text-[11px] font-bold text-[var(--ink-muted)]">
                {col.replace(/_/g, " ")}
              </h2>
              <div className="space-y-2">
                {orders
                  .filter((o) => o.status === col)
                  .map((o) => (
                    <motion.div
                      key={o.id}
                      layout={effectiveMode === "FULL"}
                      layoutId={effectiveMode === "FULL" ? o.id : undefined}
                      transition={resolveTransition(effectiveMode, MOTION_SPRING.snappy)}
                      className="rounded-lg border border-[var(--line-strong)] bg-[var(--paper)] p-3 text-xs"
                    >
                      <div className="flex items-center justify-between font-mono font-bold text-[var(--kkgs-pine)]">
                        <span>{o.code}</span>
                        <span>{o.channel}</span>
                      </div>
                      <p className="mt-1 font-semibold text-[var(--ink)]">{o.customer}</p>
                      <p className="mt-1 font-mono text-[var(--ink-secondary)]">
                        {formatPkr(paisa(o.totalPaisa))}
                      </p>
                      {col !== "OUT_FOR_DELIVERY" ? (
                        <button
                          type="button"
                          onClick={() => advanceOrder(o.id)}
                          className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--kkgs-pine)] hover:underline"
                        >
                          Move Next <ArrowRight className="h-3 w-3" />
                        </button>
                      ) : null}
                    </motion.div>
                  ))}
              </div>
            </div>
          ))}
        </div>

        {/* WhatsApp Order Inbox Parser (S26) */}
        <section className="mt-8 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-[var(--kkgs-pine)]" />
            <h2 className="text-sm font-bold">Zero-Cost WhatsApp Order Inbox (S26)</h2>
          </div>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Paste Urdu, Roman Urdu, or English customer message to parse items and quantities locally.
          </p>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            <div>
              <textarea
                rows={4}
                value={waText}
                onChange={(e) => setWaText(e.target.value)}
                className="w-full rounded-lg border border-[var(--line-strong)] bg-[var(--paper)] p-3 font-mono text-xs"
              />
              <Button onClick={runWhatsappParser} size="sm" variant="primary" className="mt-2">
                Parse WhatsApp Message
              </Button>
            </div>
            <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3 text-xs">
              <p className="font-semibold text-[var(--ink)]">Parsed Pick Lines</p>
              {parsedLines.length === 0 ? (
                <p className="mt-2 text-[var(--ink-muted)]">Click &quot;Parse WhatsApp Message&quot; to test.</p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {parsedLines.map((line, i) => (
                    <li key={i} className="flex items-center justify-between rounded bg-[var(--surface)] px-2.5 py-1.5">
                      <span>
                        {line.matchedItemName ?? line.query} ({line.qtyThousandths / 1000} {line.unitHint})
                      </span>
                      <StatusPill
                        label={line.confidence}
                        tone={
                          line.confidence === "HIGH"
                            ? "pine"
                            : line.confidence === "CHECK"
                            ? "amber"
                            : "danger"
                        }
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </PageTransition>
    </BackofficeShell>
  );
}
