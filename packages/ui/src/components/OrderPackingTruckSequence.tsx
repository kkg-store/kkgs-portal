"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, RotateCcw } from "lucide-react";
import { buildOrderEmailAscii } from "@dukaan/tokens/emailTemplates";
import { MOTION_EASE, MOTION_SPRING } from "../motion/tokens";
import { useMotion } from "../motion/MotionProvider";

type SequencePhase = "PACKING" | "LOADING" | "DEPARTING" | "PLACED";

export function OrderPackingTruckSequence({
  orderCode,
  shopName = "KKGS",
  totalLabel,
  onComplete,
  actionSlot,
}: {
  orderCode: string;
  shopName?: string;
  totalLabel?: string;
  onComplete?: () => void;
  actionSlot?: React.ReactNode;
}) {
  const { effectiveMode } = useMotion();
  const [phase, setPhase] = useState<SequencePhase>(
    effectiveMode === "OFF" ? "PLACED" : "PACKING"
  );
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    if (effectiveMode === "OFF") {
      setPhase("PLACED");
      onComplete?.();
      return;
    }

    setPhase("PACKING");
    const t1 = window.setTimeout(() => setPhase("LOADING"), 1800);
    const t2 = window.setTimeout(() => setPhase("DEPARTING"), 3500);
    const t3 = window.setTimeout(() => {
      setPhase("PLACED");
      onComplete?.();
    }, 5400);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [effectiveMode, replayKey, orderCode, onComplete]);

  const asciiLines = totalLabel
    ? buildOrderEmailAscii({ shopName, orderCode, totalLabel })
    : null;

  const badgeText = shopName.slice(0, 6).toUpperCase() || "KKGS";

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[var(--line-strong)] bg-[var(--surface)] p-6 shadow-[var(--shadow-lg)]">
      <AnimatePresence mode="wait">
        {phase !== "PLACED" ? (
          <motion.div
            key={`seq-${replayKey}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="flex flex-col items-center"
          >
            <div className="mb-3 flex w-full items-center justify-between text-xs font-mono text-[var(--ink-muted)]">
              <span>
                {phase === "PACKING"
                  ? "01 / PACKING KKGS POLY BAG..."
                  : phase === "LOADING"
                  ? "02 / LOADING INTO DELIVERY TRUCK..."
                  : "03 / DISPATCHING ORDER..."}
              </span>
              <button
                type="button"
                onClick={() => setPhase("PLACED")}
                className="text-[11px] text-[var(--primary)] hover:underline"
              >
                Skip
              </button>
            </div>

            {/* Stage Canvas */}
            <div className="relative h-44 w-full overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--paper)]">
              {/* Road */}
              <div className="absolute inset-x-0 bottom-4 h-[2px] bg-[var(--line-strong)]" />
              <div className="absolute inset-x-6 bottom-2 flex justify-between">
                {[0, 1, 2, 3, 4, 5].map((d) => (
                  <span
                    key={d}
                    className="h-[2px] w-6 rounded bg-[var(--ink-muted)]/30"
                  />
                ))}
              </div>

              {/* KKGS Poly Bag */}
              <motion.div
                initial={{ x: 40, y: 54, scale: 0.9, opacity: 1 }}
                animate={
                  phase === "PACKING"
                    ? { x: 48, y: 52, scale: 1, opacity: 1 }
                    : phase === "LOADING"
                    ? { x: 168, y: 58, scale: 0.72, opacity: 0.95 }
                    : { x: 480, y: 58, scale: 0.72, opacity: 0 }
                }
                transition={{ duration: 0.95, ease: MOTION_EASE.out }}
                className="absolute top-0 left-0 z-10"
              >
                <svg
                  width="76"
                  height="88"
                  viewBox="0 0 76 88"
                  aria-label="KKGS poly bag"
                >
                  {/* Bag Handles */}
                  <path
                    d="M22 22 C22 8, 32 8, 32 22 M44 22 C44 8, 54 8, 54 22"
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  {/* Items tucking inside during PACKING */}
                  <motion.g
                    initial={{ y: -16, opacity: 0 }}
                    animate={
                      phase === "PACKING"
                        ? { y: 4, opacity: 1 }
                        : { y: 12, opacity: 0 }
                    }
                    transition={{ duration: 0.55 }}
                  >
                    <rect x="20" y="14" width="14" height="16" rx="2" fill="#10B981" />
                    <rect x="38" y="12" width="16" height="18" rx="2" fill="#F59E0B" />
                  </motion.g>
                  {/* Poly Bag Body */}
                  <path
                    d="M12 24 L64 24 L68 78 C68 82, 65 84, 61 84 L15 84 C11 84, 8 82, 8 78 Z"
                    fill="#18181B"
                    stroke="#3B82F6"
                    strokeWidth="2.5"
                  />
                  {/* Printed KKGS Label */}
                  <rect
                    x="17"
                    y="42"
                    width="42"
                    height="24"
                    rx="4"
                    fill="#3B82F6"
                  />
                  <text
                    x="38"
                    y="58"
                    textAnchor="middle"
                    fill="#FAFAFA"
                    fontSize="11"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {badgeText}
                  </text>
                </svg>
              </motion.div>

              {/* Delivery Truck */}
              <motion.div
                initial={{ x: 140, y: 40 }}
                animate={
                  phase === "DEPARTING"
                    ? { x: 560, y: 40 }
                    : { x: 140, y: 40 }
                }
                transition={{
                  duration: phase === "DEPARTING" ? 1.55 : 0.5,
                  ease: MOTION_EASE.inOut,
                }}
                className="absolute top-0 left-0"
              >
                <svg
                  width="176"
                  height="104"
                  viewBox="0 0 176 104"
                  aria-label="Delivery truck"
                >
                  {/* Cargo Box */}
                  <rect
                    x="10"
                    y="20"
                    width="104"
                    height="60"
                    rx="6"
                    fill="#121215"
                    stroke="#FAFAFA"
                    strokeWidth="2.5"
                  />
                  {/* Cargo Side Stripe + KKGS */}
                  <rect x="20" y="36" width="84" height="22" rx="3" fill="#27272A" />
                  <text
                    x="62"
                    y="51"
                    textAnchor="middle"
                    fill="#3B82F6"
                    fontSize="11"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {badgeText} EXPRESS
                  </text>
                  {/* Cab */}
                  <path
                    d="M116 36 L146 36 L160 54 L160 80 L116 80 Z"
                    fill="#3B82F6"
                    stroke="#FAFAFA"
                    strokeWidth="2"
                  />
                  <path
                    d="M122 42 L142 42 L152 54 L122 54 Z"
                    fill="#09090B"
                  />
                  {/* Wheels */}
                  <circle cx="40" cy="84" r="11" fill="#09090B" stroke="#FAFAFA" strokeWidth="3" />
                  <circle cx="136" cy="84" r="11" fill="#09090B" stroke="#FAFAFA" strokeWidth="3" />
                </svg>
              </motion.div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="placed"
            initial={
              effectiveMode === "FULL"
                ? { opacity: 0, scale: 0.94, y: 8 }
                : { opacity: 0 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={MOTION_SPRING.snappy}
            className="flex flex-col items-center py-2 text-center"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--success)]/40 bg-[var(--success-bg)] text-[var(--success)]">
              <Check className="h-6 w-6" strokeWidth={2.75} />
            </div>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[var(--ink)]">
              Order Placed
            </h2>
            <p className="mt-1 font-mono text-xs text-[var(--ink-secondary)]">
              {badgeText} Poly Bag Packed &amp; Dispatched · {orderCode}
            </p>

            {asciiLines ? (
              <pre
                dir="ltr"
                className="mt-4 w-full max-w-sm overflow-x-auto rounded-xl border border-[var(--line)] bg-[var(--paper)] p-3 text-left font-mono text-[10px] leading-snug text-[var(--ink-secondary)]"
              >
                {asciiLines.join("\n")}
              </pre>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              {actionSlot}
              <button
                type="button"
                onClick={() => setReplayKey((k) => k + 1)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line-strong)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--muted-bg)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay Animation
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
