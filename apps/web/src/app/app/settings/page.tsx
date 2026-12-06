"use client";

import { useState } from "react";
import { DEFAULT_FEATURE_FLAGS, type FeatureFlagKey } from "@dukaan/domain";
import { Button, ConfirmHold, PageTransition, StatusPill } from "@dukaan/ui";
import { BackofficeShell } from "../../../components/BackofficeShell";

export default function SettingsPage() {
  const [flags, setFlags] = useState<Record<FeatureFlagKey, boolean>>(DEFAULT_FEATURE_FLAGS);
  const [purged, setPurged] = useState(false);

  return (
    <BackofficeShell>
      <PageTransition className="mx-auto max-w-5xl px-6 py-8">
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
          Shop Settings &amp; Signature Feature Flags
        </h1>
        <p className="mt-1 text-xs text-[var(--ink-secondary)]">
          Toggle S01–S36 signature features independently without breaking core POS/Khata flows.
        </p>

        <section className="mt-6 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold">Sample Shop Dataset (isSample: true)</h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Safe for testing. Purge sample rows before going live with real customers.
              </p>
            </div>
            {purged ? (
              <StatusPill label="Sample Data Purged" tone="pine" />
            ) : (
              <ConfirmHold
                label="Hold to Purge Sample Data"
                onConfirm={() => setPurged(true)}
              />
            )}
          </div>
        </section>

        <section className="mt-6 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
          <h2 className="text-sm font-bold">Feature Flags (S01–S36)</h2>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {(Object.keys(flags) as FeatureFlagKey[]).map((key) => (
              <label
                key={key}
                className="flex items-center justify-between rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3 py-2 text-xs"
              >
                <span className="font-mono font-medium">{key}</span>
                <input
                  type="checkbox"
                  checked={flags[key]}
                  onChange={(e) =>
                    setFlags((prev) => ({ ...prev, [key]: e.target.checked }))
                  }
                />
              </label>
            ))}
          </div>
          <div className="mt-4">
            <Button size="sm" variant="primary">
              Save Feature Flags
            </Button>
          </div>
        </section>
      </PageTransition>
    </BackofficeShell>
  );
}
