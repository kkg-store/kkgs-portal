"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, StatusPill } from "@dukaan/ui";

export default function CounterQueuePage() {
  const [tokens, setTokens] = useState([
    { token: "A-12", customer: "Fatima Bibi", bin: "Shelf B2", status: "READY" },
    { token: "A-13", customer: "Tariq Mahmood", bin: "Shelf A1", status: "PACKING" },
  ]);

  function markHandedOver(token: string) {
    setTokens((prev) =>
      prev.map((t) => (t.token === token ? { ...t, status: "HANDED_OVER" } : t))
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <Link href="/counter" className="text-xs font-semibold text-[var(--kkgs-pine)]">
        &larr; Back to Counter POS
      </Link>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold">
        Queue Tokens &amp; Pickup Shelf Handover (S07)
      </h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {tokens.map((t) => (
          <div
            key={t.token}
            className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]"
          >
            <div>
              <span className="font-[family-name:var(--font-pixel)] text-2xl font-bold text-[var(--kkgs-pine)]">
                {t.token}
              </span>
              <p className="mt-1 text-sm font-semibold">{t.customer}</p>
              <p className="text-xs text-[var(--ink-muted)]">{t.bin}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <StatusPill
                label={t.status}
                tone={t.status === "HANDED_OVER" ? "pine" : "amber"}
              />
              {t.status !== "HANDED_OVER" ? (
                <Button size="sm" variant="secondary" onClick={() => markHandedOver(t.token)}>
                  Hand Over
                </Button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
