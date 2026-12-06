"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, Send, ShieldCheck } from "lucide-react";
import { Button, PIXEL_FPS, PixelSprite, ShopCnicCard, StatusPill } from "@dukaan/ui";

export default function SuperAdminPage() {
  const [pingResult, setPingResult] = useState<string | null>(null);
  const [supportApproved, setSupportApproved] = useState(false);

  async function sendDiscordTestPing() {
    const res = await fetch("/api/webhooks/discord", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        channel: "#dukaan-health",
        message: "Health ping · Owner 0300-1234567 · email owner@alnoor.pk",
      }),
    });
    const json = (await res.json()) as {
      ok: boolean;
      data?: { channel: string; latencyMs: number; scrubbedPayload: string };
    };
    if (json.ok && json.data) {
      setPingResult(
        `Delivered to ${json.data.channel} · ${json.data.latencyMs}ms · Scrubbed: "${json.data.scrubbedPayload}"`
      );
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/app" className="text-xs font-semibold text-[var(--kkgs-pine)]">
            &larr; Backoffice
          </Link>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold">
            Platform Operations &amp; Super Admin (/admin)
          </h1>
          <p className="text-xs text-[var(--ink-secondary)]">
            Zero-snooping tenant isolation, expiring Support Access, and Discord PII-scrubbed alerts.
          </p>
        </div>
        <Link href="/admin/design-system">
          <Button variant="secondary" size="sm">
            Design System Gallery
          </Button>
        </Link>
      </div>

      <div className="mt-6">
        <ShopCnicCard
          role="ADMIN"
          holderName="Platform Ops Admin"
          shopName="Dukaan Platform Core"
          subtitle="Zero-Snooping Audit & Health"
          idNumber="42100-0000001-9"
        />
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {/* Zero-Snooping Support Access */}
        <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[var(--kkgs-pine)]" />
            <h2 className="text-sm font-bold">Zero-Snooping Support Access</h2>
          </div>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            SUPER_ADMIN receives 0 tenant rows unless Shop Owner approves an expiring pass.
          </p>
          <div className="mt-4 flex items-center justify-between rounded-lg bg-[var(--paper)] p-3 text-xs">
            <span>Kamran Karyana General Store (KKGS)</span>
            <StatusPill
              label={supportApproved ? "PASS ACTIVE (30m)" : "LOCKED (0 ROWS)"}
              tone={supportApproved ? "amber" : "pine"}
            />
          </div>
          <Button
            size="sm"
            variant="secondary"
            className="mt-3"
            onClick={() => setSupportApproved((s) => !s)}
          >
            {supportApproved ? "Revoke Support Pass" : "Simulate Owner Approval"}
          </Button>
        </section>

        {/* Discord Dev Bot Test Ping */}
        <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[var(--success)]" />
              <h2 className="text-sm font-bold">Discord Dev Bot &amp; PII Scrubbing</h2>
            </div>
            <PixelSprite name="envelope" size={20} fps={PIXEL_FPS.crisp} />
          </div>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Tests Module 23 PII firewall: strips phones, emails, and API keys before webhook send.
          </p>
          <Button
            size="sm"
            variant="primary"
            className="mt-4"
            onClick={sendDiscordTestPing}
          >
            <Send className="h-3.5 w-3.5" />
            Send test dev alert
          </Button>
          {pingResult ? (
            <p className="mt-3 rounded-lg bg-[var(--success-bg)] p-2.5 font-mono text-[11px] text-[var(--success)]">
              {pingResult}
            </p>
          ) : null}
        </section>
      </div>
    </main>
  );
}
