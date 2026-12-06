"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import {
  Button,
  MOTION_EASE,
  PageTransition,
  PaidStamp,
  PIXEL_FPS,
  PixelSprite,
  StatusPill,
  useMotion,
} from "@dukaan/ui";
import { BackofficeShell } from "../../../components/BackofficeShell";

const STEPS = [
  "Shop Profile (EN / UR)",
  "Hours & Eid/Ramadan Mode",
  "Easypaisa, JazzCash & Bank",
  "Staff PIN & Counter C1",
  "Launch Checklist",
];

export default function OnboardingWizardPage() {
  const { effectiveMode, dirSign } = useMotion();
  const [step, setStep] = useState(0);
  const [shopName, setShopName] = useState("Al-Noor Karyana & General Store");
  const [shopNameUr, setShopNameUr] = useState("النور کریانہ اینڈ جنرل اسٹور");
  const [ramadanMode, setRamadanMode] = useState(false);
  const [raastId, setRaastId] = useState("0300-1234567");
  const [staffPin, setStaffPin] = useState("1234");
  const [completed, setCompleted] = useState(false);

  return (
    <BackofficeShell>
      <PageTransition className="mx-auto max-w-3xl px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <StatusPill label="Resumable Owner Wizard" tone="pine" />
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold">
              Shop Setup &amp; Launch Wizard
            </h1>
          </div>
          <span className="font-mono text-xs text-[var(--ink-muted)]">
            Step {step + 1} of {STEPS.length}
          </span>
        </div>

        {/* Stepper Progress */}
        <div className="mt-6 grid grid-cols-5 gap-2">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className={`rounded-lg border p-2 text-start text-[11px] transition-colors ${
                idx === step
                  ? "border-[var(--kkgs-pine)] bg-[var(--accent-soft)] font-semibold text-[var(--kkgs-pine)]"
                  : idx < step
                  ? "border-[var(--success)]/40 bg-[var(--success-bg)]/50 text-[var(--success)]"
                  : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)]"
              }`}
            >
              <span className="font-mono">0{idx + 1}</span>
              <p className="mt-0.5 truncate">{label}</p>
            </button>
          ))}
        </div>

        {/* Wizard Card */}
        <div className="mt-6 overflow-hidden rounded-2xl border border-[var(--line-strong)] bg-[var(--surface)] p-6 shadow-[var(--shadow-md)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={effectiveMode === "FULL" ? { opacity: 0, x: 16 * dirSign } : { opacity: 0 }}
              animate={{ opacity: 1, x: 0 }}
              exit={effectiveMode === "FULL" ? { opacity: 0, x: -16 * dirSign } : { opacity: 0 }}
              transition={{ duration: 0.2, ease: MOTION_EASE.out }}
              className="space-y-4"
            >
              {step === 0 ? (
                <>
                  <h2 className="text-lg font-bold">1. Bilingual Shop Identity</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs text-[var(--ink-muted)]">
                        Shop Name (English)
                      </label>
                      <input
                        value={shopName}
                        onChange={(e) => setShopName(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--paper)] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--ink-muted)]">
                        Shop Name (Urdu)
                      </label>
                      <input
                        dir="rtl"
                        value={shopNameUr}
                        onChange={(e) => setShopNameUr(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--paper)] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </>
              ) : step === 1 ? (
                <>
                  <h2 className="text-lg font-bold">2. Operating Hours &amp; Ramadan Mode (S10)</h2>
                  <p className="text-xs text-[var(--ink-secondary)]">
                    Configure standard hours (08:00 – 23:00) and optional Eid/Ramadan Iftar-window scheduling.
                  </p>
                  <label className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--paper)] p-4 text-xs">
                    <div>
                      <p className="font-semibold text-[var(--ink)]">
                        Enable Ramadan &amp; Eid Mode (S10)
                      </p>
                      <p className="text-[var(--ink-muted)]">
                        Snapshots current prices &amp; shifts delivery slots around Iftar/Sehri.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={ramadanMode}
                      onChange={(e) => setRamadanMode(e.target.checked)}
                    />
                  </label>
                </>
              ) : step === 2 ? (
                <>
                  <h2 className="text-lg font-bold">3. Plain-Text Easypaisa / JazzCash / Bank Details</h2>
                  <p className="text-xs text-[var(--ink-secondary)]">
                    Displayed on storefront checkout and digital receipts for manually verified transfers.
                  </p>
                  <div>
                    <label className="block text-xs text-[var(--ink-muted)]">
                      Easypaisa / JazzCash / Bank Account
                    </label>
                    <input
                      value={raastId}
                      onChange={(e) => setRaastId(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--paper)] px-3 py-2 font-mono text-sm"
                    />
                  </div>
                </>
              ) : step === 3 ? (
                <>
                  <h2 className="text-lg font-bold">4. Counter Device C1 &amp; Staff PIN</h2>
                  <p className="text-xs text-[var(--ink-secondary)]">
                    Set the 4-digit staff unlock PIN for `/counter/lock`.
                  </p>
                  <div>
                    <label className="block text-xs text-[var(--ink-muted)]">
                      Default Cashier PIN
                    </label>
                    <input
                      value={staffPin}
                      maxLength={6}
                      onChange={(e) => setStaffPin(e.target.value)}
                      className="mt-1 w-40 rounded-lg border border-[var(--line-strong)] bg-[var(--paper)] px-3 py-2 font-mono text-sm"
                    />
                  </div>
                </>
              ) : (
                <div className="space-y-4 text-center py-4">
                  <div className="flex justify-center">
                    <PixelSprite name="shop-front" size={40} fps={PIXEL_FPS.crisp} />
                  </div>
                  <h2 className="text-xl font-bold">Ready to Launch {shopName}!</h2>
                  <div className="mx-auto max-w-sm space-y-2 text-start text-xs">
                    {[
                      "Bilingual Shop Profile configured",
                      `Payment ID: ${raastId}`,
                      `Counter C1 PIN set (${staffPin.replace(/./g, "*")})`,
                      ramadanMode ? "Eid/Ramadan Mode (S10) active" : "Standard hours active",
                    ].map((item) => (
                      <div key={item} className="flex items-center gap-2 text-[var(--success)]">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                  {completed ? (
                    <div className="pt-2">
                      <PaidStamp visible label="SHOP READY" />
                      <div className="mt-4">
                        <Link href="/counter">
                          <Button variant="pixel">Open Counter POS &rarr;</Button>
                        </Link>
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex items-center justify-between border-t border-[var(--line)] pt-4">
            <Button
              variant="ghost"
              size="sm"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </Button>
            {step < STEPS.length - 1 ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
              >
                Next Step <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                disabled={completed}
                onClick={() => setCompleted(true)}
              >
                <Sparkles className="h-4 w-4" />
                {completed ? "Completed" : "Complete Setup"}
              </Button>
            )}
          </div>
        </div>
      </PageTransition>
    </BackofficeShell>
  );
}
