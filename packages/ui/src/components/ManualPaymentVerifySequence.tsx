"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { MOTION_EASE, MOTION_SPRING } from "../motion/tokens";
import { useMotion } from "../motion/MotionProvider";

export function ManualPaymentVerifySequence({
  methodLabel,
  totalLabel,
  txRef,
  isKhata = false,
}: {
  methodLabel: string;
  totalLabel: string;
  txRef?: string;
  isKhata?: boolean;
}) {
  const { effectiveMode } = useMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (effectiveMode === "OFF") {
      setStep(2);
      return;
    }
    const t1 = window.setTimeout(() => setStep(1), 650);
    const t2 = window.setTimeout(() => setStep(2), 1400);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [effectiveMode, methodLabel, totalLabel]);

  const stages = isKhata
    ? [
        "Khata Request Logged",
        "Partial Payment Entry Pending",
        "Awaiting Admin / Manager / Owner Manual Confirm",
      ]
    : [
        `${methodLabel} Logged (${totalLabel})`,
        txRef ? `Ref / TID #${txRef} Queued` : "Manual Slip / Cash Check Queued",
        "Pending Manual Staff Verification",
      ];

  return (
    <motion.div
      initial={effectiveMode === "FULL" ? { opacity: 0, y: 8 } : { opacity: 1 }}
      animate={{ opacity: 1, y: 0 }}
      transition={MOTION_SPRING.snappy}
      className="rounded-2xl border border-[var(--warning)]/50 bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <motion.span
            animate={
              effectiveMode === "FULL"
                ? { scale: [1, 1.15, 1], opacity: [0.8, 1, 0.8] }
                : undefined
            }
            transition={{ repeat: Infinity, duration: 1.6, ease: MOTION_EASE.inOut }}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--warning-bg)] text-[var(--warning)]"
          >
            <Clock className="h-4 w-4" />
          </motion.span>
          <div>
            <p className="text-xs font-bold text-[var(--ink)]">{methodLabel}</p>
            <p className="font-mono text-[11px] text-[var(--ink-secondary)]">
              Amount: {totalLabel} {txRef ? `· Ref: ${txRef}` : ""}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-[var(--warning)]/50 bg-[var(--warning-bg)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[var(--warning)]">
          <ShieldCheck className="h-3 w-3" />
          MANUAL VERIFICATION REQUIRED
        </span>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {stages.map((label, idx) => {
          const active = idx <= step;
          return (
            <motion.div
              key={label}
              animate={{ opacity: active ? 1 : 0.45 }}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] ${
                active
                  ? "border-[var(--kkgs-pine)]/30 bg-[var(--accent-soft)]/50 font-semibold text-[var(--kkgs-pine)]"
                  : "border-[var(--line)] bg-[var(--paper)] text-[var(--ink-muted)]"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{label}</span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
