"use client";

import { useState } from "react";
import { ExternalLink, MessageSquare } from "lucide-react";
import { Button, PageTransition, StatusPill } from "@dukaan/ui";
import {
  buildWhatsAppLink,
  formatPkr,
  lintReminderTemplate,
  paisa,
} from "@dukaan/domain";
import { BackofficeShell } from "../../../components/BackofficeShell";
import { SHOP_COUPONS } from "../../../lib/coupons/coupons";
import { SAMPLE_PARTIES } from "../../../lib/store/demoSeed";

export default function CommsPage() {
  const [template, setTemplate] = useState(
    "Assalam-o-Alaikum {name}, a polite reminder from KKGS (Kamran Karyana General Store) regarding your Khata balance of {balance}. JazakAllah!"
  );
  const [dryRunResult, setDryRunResult] = useState<string | null>(null);

  const lint = lintReminderTemplate(template);

  async function runDryRun() {
    const res = await fetch("/api/cron/reminders", { method: "POST" });
    const json = (await res.json()) as {
      ok: boolean;
      data?: { planned: Array<{ name: string; decision: { eligible: boolean; reason?: string } }> };
    };
    if (json.ok && json.data) {
      const eligible = json.data.planned.filter((p) => p.decision.eligible).length;
      setDryRunResult(
        `Dry Run complete: ${eligible} of ${json.data.planned.length} customers eligible (quiet-hours & dispute checks passed).`
      );
    }
  }

  return (
    <BackofficeShell>
      <PageTransition className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
              Polite Reminders &amp; Comms Hub
            </h1>
            <p className="text-xs text-[var(--ink-secondary)]">
              Consent-enforced 13-step skip-check cascade, quiet-hour safe, and 1-tap wa.me queue.
            </p>
          </div>
          <Button size="sm" variant="secondary" onClick={runDryRun}>
            Dry Run Tomorrow
          </Button>
        </div>

        {dryRunResult ? (
          <div className="mt-4 rounded-xl border border-[var(--success)]/40 bg-[var(--success-bg)] px-4 py-2.5 text-xs font-medium text-[var(--success)]">
            {dryRunResult}
          </div>
        ) : null}

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Template Linter */}
          <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">Template Tone &amp; Linter</h2>
              <StatusPill
                label={lint.valid ? "Polite & Approved" : `Blocked: ${lint.violations.join(", ")}`}
                tone={lint.valid ? "pine" : "danger"}
              />
            </div>
            <textarea
              rows={4}
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
              className="mt-3 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--paper)] p-3 text-xs"
            />
            <p className="mt-2 text-[11px] text-[var(--ink-muted)]">
              Harsh or threatening words (e.g. &quot;police&quot;, &quot;defaulter&quot;, &quot;court&quot;) are automatically blocked.
            </p>
          </section>

          {/* One-Handed wa.me Queue */}
          <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[var(--kkgs-pine)]" />
              <h2 className="text-sm font-bold">Today&apos;s wa.me Queue</h2>
            </div>
            <ul className="mt-3 divide-y divide-[var(--line)] text-xs">
              {SAMPLE_PARTIES.filter((p) => p.kind === "CUSTOMER").map((p) => {
                const msg = template
                  .replace("{name}", p.name)
                  .replace("{balance}", formatPkr(paisa(p.balancePaisa)));
                const link = buildWhatsAppLink(p.phone, msg);
                return (
                  <li key={p.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="font-semibold">{p.name}</p>
                      <p className="text-[var(--ink-muted)]">
                        {formatPkr(paisa(p.balancePaisa))} · {p.oldestUnpaidDays}d overdue
                      </p>
                    </div>
                    <a
                      href={link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--kkgs-pine)] px-2.5 py-1.5 font-medium text-[var(--kkgs-pine)] hover:bg-[var(--accent-soft)]"
                    >
                      Open wa.me <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        {/* Newsletter Campaigns & Coupons Manager */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
            <h2 className="text-sm font-bold text-[var(--kkgs-pine)]">
              Automated Newsletter &amp; Alert Triggers
            </h2>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Triggered automatically via WhatsApp / Email for customer lifecycle events.
            </p>
            <ul className="mt-3 space-y-2 text-xs">
              {[
                ["Empty / Abandoned Cart", "Items left in thaila reminder + KKGS10 coupon"],
                ["Payment Pending", "Easypaisa / JazzCash / Bank TID manual verify reminder"],
                ["Order Ready", "Packed & ready for counter pickup or mohalla rider"],
                ["Live Event / Sale", "Jumma & Monthly Rashan Mela top banner broadcast"],
              ].map(([name, desc]) => (
                <li
                  key={name}
                  className="flex items-center justify-between rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3 py-2"
                >
                  <div>
                    <p className="font-semibold text-[var(--ink)]">{name}</p>
                    <p className="text-[11px] text-[var(--ink-muted)]">{desc}</p>
                  </div>
                  <StatusPill label="ACTIVE" tone="pine" />
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
            <h2 className="text-sm font-bold text-[var(--kkgs-pine)]">
              Active Shop Coupons
            </h2>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Integer paisa &amp; basis-points coupons usable on Storefront &amp; POS.
            </p>
            <ul className="mt-3 space-y-2 text-xs">
              {SHOP_COUPONS.map((c) => (
                <li
                  key={c.code}
                  className="flex items-center justify-between rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3 py-2"
                >
                  <div>
                    <p className="font-mono font-bold text-[var(--kkgs-pine)]">{c.code}</p>
                    <p className="text-[11px] text-[var(--ink-secondary)]">{c.label}</p>
                  </div>
                  <StatusPill
                    label={`Min Rs ${Math.round(c.minSubtotalPaisa / 100)}`}
                    tone="amber"
                  />
                </li>
              ))}
            </ul>
          </section>
        </div>
      </PageTransition>
    </BackofficeShell>
  );
}
