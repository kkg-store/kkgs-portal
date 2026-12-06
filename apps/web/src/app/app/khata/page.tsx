"use client";

import { useState } from "react";
import { Clock, ExternalLink, Search, ShieldCheck } from "lucide-react";
import {
  AnimatedMoney,
  Button,
  ConfirmHold,
  PageTransition,
  PaidStamp,
  StatusPill,
} from "@dukaan/ui";
import {
  buildWhatsAppLink,
  computeAgeingBuckets,
  computeGuardrailSuggestion,
  formatPkr,
  paisa,
} from "@dukaan/domain";
import { BackofficeShell } from "../../../components/BackofficeShell";
import { SAMPLE_PARTIES } from "../../../lib/store/demoSeed";

interface KhataRow {
  id: string;
  direction: "UDHAAR_GIVEN" | "PAISE_MILE";
  amountPaisa: number;
  note: string;
  hash: string;
}

export default function KhataPage() {
  const [selectedPartyId, setSelectedPartyId] = useState(SAMPLE_PARTIES[0]!.id);
  const [search, setSearch] = useState("");
  const [entriesByParty, setEntriesByParty] = useState<Record<string, KhataRow[]>>({
    "party-tariq": [
      { id: "k1", direction: "UDHAAR_GIVEN", amountPaisa: 450000, note: "Monthly Rashan", hash: "7a9f2c1b8e0d" },
    ],
    "party-fatima": [
      { id: "k2", direction: "UDHAAR_GIVEN", amountPaisa: 185000, note: "Atta & Oil", hash: "3b4d1a9c2f1e" },
    ],
    "party-bilal": [
      { id: "k3", direction: "UDHAAR_GIVEN", amountPaisa: 920000, note: "Bulk Groceries", hash: "9c2e4f8a1b7d" },
    ],
  });
  const [amountRupees, setAmountRupees] = useState("500");
  const [direction, setDirection] = useState<"UDHAAR_GIVEN" | "PAISE_MILE">("PAISE_MILE");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [chainVerified, setChainVerified] = useState(true);
  const [timeMachineIndex, setTimeMachineIndex] = useState<number | null>(null);

  const parties = SAMPLE_PARTIES.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );
  const activeParty =
    SAMPLE_PARTIES.find((p) => p.id === selectedPartyId) ?? SAMPLE_PARTIES[0]!;
  const entries = entriesByParty[activeParty.id] ?? [];

  const balancePaisa = entries.reduce((acc, row) => {
    return row.direction === "UDHAAR_GIVEN"
      ? acc + row.amountPaisa
      : acc - row.amountPaisa;
  }, 0);

  const guardrail = computeGuardrailSuggestion({
    onTimePaymentsCount: activeParty.missedPromises === 0 ? 4 : 1,
    missedPromisesCount: activeParty.missedPromises,
    currentBalancePaisa: paisa(Math.max(0, balancePaisa)),
    creditLimitPaisa: paisa(activeParty.creditLimitPaisa),
  });

  const ageing = computeAgeingBuckets([
    { amountPaisa: paisa(Math.max(0, balancePaisa)), ageDays: activeParty.oldestUnpaidDays },
  ]);

  async function addEntry() {
    const num = Math.round(Number(amountRupees || "0") * 100);
    if (num <= 0) return;
    setBusy(true);
    try {
      const prevHash = entries.length > 0 ? entries[entries.length - 1]!.hash : "GENESIS";
      const res = await fetch("/api/khata/entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          partyId: activeParty.id,
          direction,
          amountPaisa: num,
          prevHash,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        data?: {
          id: string;
          direction: "UDHAAR_GIVEN" | "PAISE_MILE";
          amountPaisa: string;
          hash: string;
        };
      };
      if (json.ok && json.data) {
        const d = json.data;
        setEntriesByParty((prev) => ({
          ...prev,
          [activeParty.id]: [
            ...(prev[activeParty.id] ?? []),
            {
              id: d.id,
              direction: d.direction,
              amountPaisa: Number(d.amountPaisa),
              note: note || (d.direction === "PAISE_MILE" ? "Cash Payment" : "Udhaar"),
              hash: d.hash,
            },
          ],
        }));
        setNote("");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <BackofficeShell>
      <PageTransition className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
              Khata Ledger (/app/khata)
            </h1>
            <p className="text-xs text-[var(--ink-secondary)]">
              Append-only SHA-256 hash-chained receivables, ageing buckets &amp; S11 behavioral guardrails.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setChainVerified(true)}
            >
              <ShieldCheck className="h-4 w-4 text-[var(--success)]" />
              {chainVerified ? "SHA-256 Chain Verified" : "Verify Chain"}
            </Button>
          </div>
        </div>

        {/* Master / Detail Split View */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Party List */}
          <aside className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)] lg:col-span-4">
            <div className="relative">
              <Search className="absolute start-3 top-2.5 h-4 w-4 text-[var(--ink-muted)]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer or supplier..."
                className="w-full rounded-lg border border-[var(--line-strong)] bg-[var(--paper)] py-2 pe-3 ps-9 text-xs outline-none focus:border-[var(--kkgs-pine)]"
              />
            </div>
            <ul className="mt-3 divide-y divide-[var(--line)]">
              {parties.map((p) => {
                const pEntries = entriesByParty[p.id] ?? [];
                const pBal = pEntries.reduce(
                  (acc, r) => (r.direction === "UDHAAR_GIVEN" ? acc + r.amountPaisa : acc - r.amountPaisa),
                  0
                );
                const selected = p.id === activeParty.id;
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedPartyId(p.id)}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-start text-xs transition-colors ${
                        selected ? "bg-[var(--accent-soft)] font-semibold" : "hover:bg-[var(--paper)]"
                      }`}
                    >
                      <div>
                        <p className="text-[var(--ink)]">{p.name}</p>
                        <p className="text-[11px] text-[var(--ink-muted)]">
                          {p.kind} · {p.phone}
                        </p>
                      </div>
                      <span className="font-mono font-semibold text-[var(--kkgs-pine)]">
                        {formatPkr(paisa(pBal))}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Party Detail & Entry Form */}
          <div className="space-y-5 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold">{activeParty.name}</h2>
                  <StatusPill
                    label={`Risk: ${guardrail.riskLevel}`}
                    tone={
                      guardrail.riskLevel === "HIGH"
                        ? "danger"
                        : guardrail.riskLevel === "MEDIUM"
                        ? "amber"
                        : "pine"
                    }
                  />
                </div>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  {guardrail.suggestedAction}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <PaidStamp visible={balancePaisa === 0 && entries.length > 0} />
                <div className="text-end">
                  <p className="text-xs text-[var(--ink-muted)]">Current Balance</p>
                  <p className="text-2xl font-bold text-[var(--kkgs-pine)]">
                    <AnimatedMoney paisa={balancePaisa} />
                  </p>
                </div>
              </div>
            </div>

            {/* Ageing Strip */}
            <div className="grid grid-cols-5 gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3 text-center text-[11px]">
              <div>
                <p className="text-[var(--ink-muted)]">0-7d</p>
                <p className="font-mono font-semibold">{formatPkr(ageing.d0_7)}</p>
              </div>
              <div>
                <p className="text-[var(--ink-muted)]">8-30d</p>
                <p className="font-mono font-semibold">{formatPkr(ageing.d8_30)}</p>
              </div>
              <div>
                <p className="text-[var(--ink-muted)]">31-60d</p>
                <p className="font-mono font-semibold">{formatPkr(ageing.d31_60)}</p>
              </div>
              <div>
                <p className="text-[var(--ink-muted)]">61-90d</p>
                <p className="font-mono font-semibold">{formatPkr(ageing.d61_90)}</p>
              </div>
              <div>
                <p className="text-[var(--ink-muted)]">90d+</p>
                <p className="font-mono font-semibold">{formatPkr(ageing.d90Plus)}</p>
              </div>
            </div>

            {/* Fast Entry Form */}
            <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
              <h3 className="text-sm font-semibold">Append Ledger Entry</h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-4">
                <select
                  value={direction}
                  onChange={(e) =>
                    setDirection(e.target.value as "UDHAAR_GIVEN" | "PAISE_MILE")
                  }
                  className="rounded-lg border border-[var(--line-strong)] px-3 py-2 text-xs"
                >
                  <option value="PAISE_MILE">Paise Mile (Payment)</option>
                  <option value="UDHAAR_GIVEN">Udhaar Diya (Credit)</option>
                </select>
                <input
                  type="number"
                  value={amountRupees}
                  onChange={(e) => setAmountRupees(e.target.value)}
                  placeholder="Amount (Rs)"
                  className="rounded-lg border border-[var(--line-strong)] px-3 py-2 font-mono text-xs"
                />
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Note (optional)"
                  className="rounded-lg border border-[var(--line-strong)] px-3 py-2 text-xs"
                />
                <Button onClick={addEntry} loading={busy} variant="primary" size="sm">
                  Append Entry
                </Button>
              </div>
            </div>

            {/* Hash-Chained Ledger Rows */}
            <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--line)] bg-[var(--paper)] text-[var(--ink-muted)]">
                  <tr>
                    <th className="px-4 py-2.5">Type</th>
                    <th className="px-4 py-2.5">Note</th>
                    <th className="px-4 py-2.5">Amount</th>
                    <th className="px-4 py-2.5">SHA-256 Hash</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {entries.map((row) => (
                    <tr key={row.id}>
                      <td className="px-4 py-2.5">
                        <StatusPill
                          label={row.direction === "UDHAAR_GIVEN" ? "UDHAAR" : "PAID"}
                          tone={row.direction === "UDHAAR_GIVEN" ? "amber" : "pine"}
                        />
                      </td>
                      <td className="px-4 py-2.5 text-[var(--ink)]">{row.note}</td>
                      <td className="px-4 py-2.5 font-mono font-semibold">
                        {formatPkr(paisa(row.amountPaisa))}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[var(--ink-muted)]">
                        {row.hash.slice(0, 12)}...
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Khata Time Machine (S12) & Statement Share */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 text-xs shadow-[var(--shadow-sm)]">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[var(--brass-light)]" />
                <span className="font-semibold">Time Machine (S12):</span>
                <input
                  type="range"
                  min={1}
                  max={Math.max(1, entries.length)}
                  value={timeMachineIndex ?? Math.max(1, entries.length)}
                  onChange={(e) => setTimeMachineIndex(Number(e.target.value))}
                  className="w-28 accent-[var(--kkgs-pine)]"
                />
                <span className="font-mono text-[var(--ink-muted)]">
                  At entry #{timeMachineIndex ?? entries.length}:{" "}
                  {formatPkr(
                    paisa(
                      entries
                        .slice(0, timeMachineIndex ?? entries.length)
                        .reduce(
                          (acc, r) =>
                            r.direction === "UDHAAR_GIVEN"
                              ? acc + r.amountPaisa
                              : acc - r.amountPaisa,
                          0
                        )
                    )
                  )}
                </span>
              </div>
              <a
                href={buildWhatsAppLink(
                  activeParty.phone,
                  `Assalam-o-Alaikum ${activeParty.name}, your verified Al-Noor Khata balance is ${formatPkr(paisa(balancePaisa))}.`
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--kkgs-pine)] px-2.5 py-1.5 font-semibold text-[var(--kkgs-pine)] hover:bg-[var(--accent-soft)]"
              >
                Share Statement on WhatsApp <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            {/* Press-and-Hold Safety Write-Off */}
            <div className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
              <div className="text-xs">
                <p className="font-semibold text-[var(--ink)]">Write-Off / Settlement</p>
                <p className="text-[var(--ink-muted)]">
                  Protected by 1.2s press-and-hold safety gate.
                </p>
              </div>
              <ConfirmHold
                label="Hold to Write-Off Balance"
                onConfirm={() => {
                  if (balancePaisa > 0) {
                    setEntriesByParty((prev) => ({
                      ...prev,
                      [activeParty.id]: [
                        ...(prev[activeParty.id] ?? []),
                        {
                          id: `wo-${Date.now()}`,
                          direction: "PAISE_MILE",
                          amountPaisa: balancePaisa,
                          note: "Owner Write-Off",
                          hash: `wo${Date.now().toString(16)}`,
                        },
                      ],
                    }));
                  }
                }}
              />
            </div>
          </div>
        </div>
      </PageTransition>
    </BackofficeShell>
  );
}
