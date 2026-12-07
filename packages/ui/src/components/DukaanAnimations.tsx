"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_SPRING,
} from "../motion/tokens";
import { resolveTransition, useMotion } from "../motion/MotionProvider";

/* -------------------------------------------------------------------------- */
/* 1. TARAZU (BALANCE SCALE) PRELOADER                                        */
/* -------------------------------------------------------------------------- */
export function TarazuPreloader({
  shopName = "Dukaan",
  onComplete,
  durationMs = 1000,
}: {
  shopName?: string;
  onComplete?: () => void;
  durationMs?: number;
}) {
  const { effectiveMode } = useMotion();
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (effectiveMode === "OFF") {
      setDone(true);
      onComplete?.();
      return;
    }
    const clamped = Math.min(durationMs, MOTION_DURATION.preloader * 1000);
    const timer = window.setTimeout(() => {
      setDone(true);
      onComplete?.();
    }, clamped);

    const skip = () => {
      window.clearTimeout(timer);
      setDone(true);
      onComplete?.();
    };
    window.addEventListener("keydown", skip, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", skip);
    };
  }, [durationMs, effectiveMode, onComplete]);

  return (
    <AnimatePresence>
      {!done ? (
        <motion.div
          role="status"
          aria-label="Opening shop scale"
          onClick={() => {
            setDone(true);
            onComplete?.();
          }}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={resolveTransition(effectiveMode, {
            duration: MOTION_DURATION.fast,
            ease: MOTION_EASE.out,
          })}
          className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-[var(--paper)]/95 backdrop-blur-xs"
        >
          <svg
            width="120"
            height="92"
            viewBox="0 0 120 92"
            fill="none"
            aria-hidden="true"
          >
            {/* Base & pillar */}
            <rect x="42" y="80" width="36" height="6" rx="2" fill="var(--kkgs-pine)" />
            <rect x="57" y="22" width="6" height="58" rx="2" fill="var(--kkgs-pine)" />
            <circle cx="60" cy="22" r="4" fill="var(--warning)" />
            {/* Tilting beam */}
            <motion.g
              style={{ transformOrigin: "60px 22px" }}
              initial={{ rotate: -14 }}
              animate={
                effectiveMode === "FULL"
                  ? { rotate: [-14, 11, -5, 0] }
                  : { rotate: 0 }
              }
              transition={resolveTransition(effectiveMode, {
                duration: 0.85,
                ease: MOTION_EASE.out,
              })}
            >
              <rect x="20" y="20" width="80" height="4" rx="2" fill="var(--kkgs-pine)" />
              {/* Left pan */}
              <line x1="26" y1="24" x2="18" y2="52" stroke="var(--ink-muted)" strokeWidth="1.5" />
              <line x1="26" y1="24" x2="34" y2="52" stroke="var(--ink-muted)" strokeWidth="1.5" />
              <path d="M14 52 H38 L34 60 H18 Z" fill="var(--warning)" />
              <rect x="21" y="45" width="10" height="7" rx="1" fill="var(--kkgs-pine)" />
              {/* Right pan */}
              <line x1="94" y1="24" x2="86" y2="52" stroke="var(--ink-muted)" strokeWidth="1.5" />
              <line x1="94" y1="24" x2="102" y2="52" stroke="var(--ink-muted)" strokeWidth="1.5" />
              <path d="M82 52 H106 L102 60 H86 Z" fill="var(--warning)" />
              <rect x="89" y="46" width="10" height="6" rx="1" fill="var(--success)" />
            </motion.g>
          </svg>
          <p className="mt-2 font-mono text-xs font-bold tracking-widest text-[var(--kkgs-pine)] uppercase">
            {shopName} · 0.00 kg
          </p>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. SHUTTER ROLL-UP PRELOADER ("Dukaan Khul Rahi Hai")                      */
/* -------------------------------------------------------------------------- */
export function ShutterRollupPreloader({
  label = "Dukaan Khul Rahi Hai...",
  onComplete,
}: {
  label?: string;
  onComplete?: () => void;
}) {
  const { effectiveMode } = useMotion();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (effectiveMode === "OFF") {
      setOpen(true);
      onComplete?.();
      return;
    }
    const t = window.setTimeout(() => {
      setOpen(true);
      onComplete?.();
    }, 650);
    return () => window.clearTimeout(t);
  }, [effectiveMode, onComplete]);

  return (
    <AnimatePresence>
      {!open ? (
        <motion.div
          role="status"
          aria-label={label}
          onClick={() => {
            setOpen(true);
            onComplete?.();
          }}
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={resolveTransition(effectiveMode, {
            duration: 0.55,
            ease: MOTION_EASE.out,
          })}
          className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-[repeating-linear-gradient(180deg,var(--kkgs-pine)_0px,var(--kkgs-pine)_22px,#233532_22px,#233532_26px)] text-white"
        >
          <div className="rounded-lg border border-white/25 bg-black/30 px-4 py-2 text-center backdrop-blur-xs">
            <p className="font-mono text-xs font-bold tracking-widest uppercase">
              {label}
            </p>
          </div>
          <div className="mt-6 h-2 w-24 rounded-full bg-white/30" />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. CHAI & REGISTER STAMP PRELOADER                                         */
/* -------------------------------------------------------------------------- */
export function ChaiRegisterPreloader({
  label = "READY",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  const { effectiveMode } = useMotion();

  return (
    <div
      className={`inline-flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 shadow-[var(--shadow-sm)] ${className}`}
    >
      {/* Steaming pixel chai cup */}
      <svg width="32" height="32" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
        <motion.g
          animate={
            effectiveMode === "FULL"
              ? { y: [0, -1.5, 0], opacity: [0.4, 1, 0.4] }
              : {}
          }
          transition={{ repeat: Infinity, duration: 1.4 }}
        >
          <rect x="5" y="1" width="1" height="2" fill="var(--ink-muted)" />
          <rect x="8" y="0" width="1" height="3" fill="var(--ink-muted)" />
        </motion.g>
        <rect x="3" y="5" width="8" height="8" fill="var(--warning)" />
        <rect x="4" y="6" width="6" height="2" fill="#8C5828" />
        <rect x="11" y="7" width="2" height="4" fill="var(--kkgs-pine)" />
        <rect x="2" y="13" width="10" height="2" fill="var(--kkgs-pine)" />
      </svg>

      {/* Khata notebook + stamp */}
      <div className="flex flex-col">
        <span className="text-[11px] font-semibold text-[var(--ink-secondary)]">
          Khata &amp; Counter
        </span>
        <motion.span
          initial={effectiveMode === "FULL" ? { scale: 1.5, opacity: 0, rotate: -10 } : { opacity: 1 }}
          animate={{ scale: 1, opacity: 1, rotate: -4 }}
          transition={resolveTransition(effectiveMode, {
            duration: MOTION_DURATION.slow,
            ease: MOTION_EASE.stamp,
          })}
          className="mt-0.5 inline-block w-fit rounded border border-[var(--success)] bg-[var(--success-bg)] px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-widest text-[var(--success)]"
        >
          {label}
        </motion.span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. BARCODE LASER SWEEP PRELOADER                                           */
/* -------------------------------------------------------------------------- */
export function BarcodeLaserPreloader({
  initials = "KKGS",
  className = "",
}: {
  initials?: string;
  className?: string;
}) {
  const { effectiveMode } = useMotion();

  return (
    <div
      className={`relative inline-flex flex-col items-center justify-center overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] px-5 py-3 ${className}`}
    >
      <div className="flex items-end gap-1" aria-hidden="true">
        {[22, 16, 22, 12, 22, 18, 22, 14, 22].map((h, i) => (
          <span
            key={i}
            style={{ height: `${h}px` }}
            className={`inline-block rounded-xs bg-[var(--kkgs-pine)] ${
              i % 3 === 0 ? "w-1" : "w-0.5"
            }`}
          />
        ))}
      </div>
      {effectiveMode === "FULL" ? (
        <motion.div
          aria-hidden="true"
          animate={{ x: ["-110%", "110%"] }}
          transition={{ repeat: Infinity, duration: 1.1, ease: "linear" }}
          className="pointer-events-none absolute inset-y-1 left-0 w-1 bg-[var(--danger)]/80 shadow-[0_0_8px_var(--danger)]"
        />
      ) : null}
      <span className="mt-1.5 font-mono text-[10px] font-bold tracking-[0.25em] text-[var(--ink-secondary)]">
        {initials}
      </span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. PAPER GRAIN SKELETON SHIMMER                                            */
/* -------------------------------------------------------------------------- */
export function PaperGrainSkeleton({
  rows = 3,
  className = "",
}: {
  rows?: number;
  className?: string;
}) {
  const { effectiveMode } = useMotion();

  return (
    <div className={`space-y-2.5 ${className}`} aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="relative h-10 w-full overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--muted-bg)]"
        >
          {effectiveMode === "FULL" ? (
            <motion.div
              animate={{ x: ["-100%", "100%"] }}
              transition={{
                repeat: Infinity,
                duration: 1.5,
                ease: "linear",
                delay: i * 0.12,
              }}
              className="absolute inset-0 bg-[linear-gradient(110deg,transparent_20%,rgba(255,255,255,0.65)_50%,transparent_80%)]"
            />
          ) : null}
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. RUBBER STAMP SLAM (PAID / WASOOL / UDHAAR / VERIFIED)                   */
/* -------------------------------------------------------------------------- */
export type RubberStampTone = "success" | "warning" | "danger" | "pine";

export function RubberStampSlam({
  label = "WASOOL",
  show = true,
  tone = "success",
  sublabel,
}: {
  label?: string;
  show?: boolean;
  tone?: RubberStampTone;
  sublabel?: string;
}) {
  const { effectiveMode } = useMotion();
  const toneStyles: Record<RubberStampTone, string> = {
    success: "border-[var(--success)] bg-[var(--success-bg)]/90 text-[var(--success)]",
    warning: "border-[var(--warning)] bg-[var(--warning-bg)]/90 text-[var(--warning)]",
    danger: "border-[var(--danger)] bg-[var(--danger-bg)]/90 text-[var(--danger)]",
    pine: "border-[var(--kkgs-pine)] bg-[var(--accent-soft)] text-[var(--kkgs-pine)]",
  };

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          initial={
            effectiveMode === "FULL"
              ? { scale: 1.9, opacity: 0, rotate: -14 }
              : { opacity: 0 }
          }
          animate={{ scale: 1, opacity: 1, rotate: -5 }}
          exit={{ opacity: 0, scale: 0.92 }}
          transition={resolveTransition(effectiveMode, {
            duration: MOTION_DURATION.slow,
            ease: MOTION_EASE.stamp,
          })}
          className={`inline-flex select-none flex-col items-center rounded-md border-[3px] px-3 py-1 font-mono shadow-sm ${toneStyles[tone]}`}
        >
          <span className="text-sm font-black tracking-[0.2em] uppercase">
            {label}
          </span>
          {sublabel ? (
            <span className="text-[9px] font-semibold tracking-wider opacity-85">
              {sublabel}
            </span>
          ) : null}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* -------------------------------------------------------------------------- */
/* 7. MECHANICAL CASH DRAWER & COIN CASCADE                                   */
/* -------------------------------------------------------------------------- */
export function CashDrawerCoinCascade({
  triggerKey,
  amountLabel,
}: {
  triggerKey: number;
  amountLabel?: string;
}) {
  const { effectiveMode } = useMotion();

  return (
    <div className="relative inline-flex items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5">
      <div className="relative h-6 w-8 overflow-hidden rounded border border-[var(--kkgs-pine)]/40 bg-[var(--muted-bg)]">
        {/* Drawer slot */}
        <div className="mx-auto mt-1 h-1 w-5 rounded-full bg-[var(--kkgs-pine)]" />
        <AnimatePresence mode="popLayout">
          {triggerKey > 0 && effectiveMode !== "OFF" ? (
            <motion.div
              key={triggerKey}
              initial={{ y: -12, opacity: 0, scale: 0.7 }}
              animate={{ y: 6, opacity: [0, 1, 1, 0], scale: 1 }}
              transition={{ duration: 0.65, ease: MOTION_EASE.out }}
              className="mx-auto h-3 w-3 rounded-full border border-[var(--warning)] bg-[var(--warning-bg)]"
            />
          ) : null}
        </AnimatePresence>
      </div>
      {amountLabel ? (
        <span className="font-mono text-xs font-bold tabular-nums text-[var(--kkgs-pine)]">
          {amountLabel}
        </span>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 8. LOOSE-WEIGHT BORI (SACK) FILL                                           */
/* -------------------------------------------------------------------------- */
export function LooseWeightSackFill({
  grams,
  maxGrams = 5000,
}: {
  grams: number;
  maxGrams?: number;
}) {
  const { effectiveMode } = useMotion();
  const pct = Math.max(0.05, Math.min(1, grams / Math.max(1, maxGrams)));

  return (
    <div className="inline-flex items-center gap-2.5 rounded-xl border border-[var(--line)] bg-[var(--muted-bg)] px-3 py-2">
      <svg width="36" height="40" viewBox="0 0 36 40" fill="none" aria-hidden="true">
        <defs>
          <clipPath id="bori-clip">
            <path d="M10 10 C8 14 5 20 6 32 C6 35 10 37 18 37 C26 37 30 35 30 32 C31 20 28 14 26 10 Z" />
          </clipPath>
        </defs>
        {/* Sack outline */}
        <path
          d="M12 4 L24 4 L22 10 L14 10 Z"
          fill="var(--warning-bg)"
          stroke="var(--kkgs-pine)"
          strokeWidth="1.5"
        />
        <path
          d="M10 10 C8 14 5 20 6 32 C6 35 10 37 18 37 C26 37 30 35 30 32 C31 20 28 14 26 10 Z"
          fill="var(--surface)"
          stroke="var(--kkgs-pine)"
          strokeWidth="1.5"
        />
        <g clipPath="url(#bori-clip)">
          <motion.rect
            x="4"
            y="10"
            width="28"
            height="28"
            fill="var(--warning)"
            style={{ transformOrigin: "bottom" }}
            animate={{ scaleY: pct }}
            transition={resolveTransition(effectiveMode, MOTION_SPRING.snappy)}
          />
        </g>
      </svg>
      <div className="text-xs">
        <p className="font-mono font-bold tabular-nums text-[var(--ink)]">
          {(grams / 1000).toFixed(3)} kg
        </p>
        <p className="text-[10px] text-[var(--ink-muted)]">
          {Math.round(pct * 100)}% of {(maxGrams / 1000).toFixed(0)}kg bori
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 9. RIDER LIVE ROUTE BREADCRUMB                                             */
/* -------------------------------------------------------------------------- */
const ROUTE_STAGES = [
  "Confirmed",
  "Packing",
  "On the Way",
  "Mohalla Gate",
  "Delivered",
] as const;

export function RiderRouteBreadcrumb({
  activeStageIndex = 2,
}: {
  activeStageIndex?: number;
}) {
  const { effectiveMode, isRtl } = useMotion();
  const clamped = Math.max(0, Math.min(ROUTE_STAGES.length - 1, activeStageIndex));
  const pct = (clamped / (ROUTE_STAGES.length - 1)) * 100;

  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
      <div className="relative mb-3 h-6">
        <div className="absolute inset-x-2 top-3 h-0.5 border-t-2 border-dashed border-[var(--line-strong)]" />
        <motion.div
          animate={{ left: isRtl ? `${100 - pct}%` : `${pct}%` }}
          transition={resolveTransition(effectiveMode, MOTION_SPRING.gentle)}
          style={{ transform: `translateX(-50%) ${isRtl ? "scaleX(-1)" : ""}` }}
          className="absolute top-0 inline-flex h-6 w-6 items-center justify-center rounded-full border border-[var(--kkgs-pine)] bg-[var(--accent-soft)] text-[11px]"
          aria-hidden="true"
        >
          🛵
        </motion.div>
      </div>
      <div className="grid grid-cols-5 gap-1 text-center">
        {ROUTE_STAGES.map((stage, idx) => {
          const done = idx <= clamped;
          return (
            <div key={stage} className="flex flex-col items-center gap-1">
              <span
                className={`h-2 w-2 rounded-full ${
                  done ? "bg-[var(--success)]" : "bg-[var(--line-strong)]"
                }`}
              />
              <span
                className={`text-[10px] leading-tight ${
                  done ? "font-semibold text-[var(--ink)]" : "text-[var(--ink-muted)]"
                }`}
              >
                {stage}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 10. COUNTER BELL REFRESH                                                   */
/* -------------------------------------------------------------------------- */
export function CounterBellRefresh({
  onRefresh,
  label = "Refresh",
}: {
  onRefresh: () => void;
  label?: string;
}) {
  const { effectiveMode } = useMotion();
  const [ringKey, setRingKey] = useState(0);

  return (
    <button
      type="button"
      onClick={() => {
        setRingKey((k) => k + 1);
        onRefresh();
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--kkgs-pine)] hover:bg-[var(--muted-bg)]"
    >
      <motion.svg
        key={ringKey}
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        animate={
          ringKey > 0 && effectiveMode === "FULL"
            ? { rotate: [0, -18, 15, -10, 6, 0] }
            : {}
        }
        transition={{ duration: 0.45 }}
        aria-hidden="true"
      >
        <path d="M6 17h12" />
        <path d="M4 20h16" />
        <path d="M7 17a5 5 0 0 1 10 0" />
        <path d="M12 9v3" />
      </motion.svg>
      <span>{label}</span>
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* 11. ZERO-TO-HERO EMPTY STATE DOODLES                                       */
/* -------------------------------------------------------------------------- */
export type EmptyDoodleKind = "empty-thaila" | "hisaab-saaf" | "offline-sync";

export function EmptyStateDoodle({
  kind,
  title,
  subtitle,
}: {
  kind: EmptyDoodleKind;
  title: string;
  subtitle?: string;
}) {
  const { effectiveMode } = useMotion();

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--line-strong)] bg-[var(--muted-bg)]/60 px-6 py-8 text-center">
      <motion.div
        animate={effectiveMode === "FULL" ? { y: [0, -3, 0] } : {}}
        transition={{ repeat: Infinity, duration: 2.8, ease: "easeInOut" }}
        aria-hidden="true"
      >
        {kind === "empty-thaila" ? (
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
            <path d="M22 22 C22 13 42 13 42 22" stroke="var(--kkgs-pine)" strokeWidth="2.5" />
            <rect x="14" y="22" width="36" height="32" rx="4" fill="var(--surface)" stroke="var(--kkgs-pine)" strokeWidth="2.5" />
            <text x="32" y="42" textAnchor="middle" fontSize="9" fontWeight="bold" fill="var(--ink-muted)">
              THAILA
            </text>
          </svg>
        ) : kind === "hisaab-saaf" ? (
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
            <rect x="14" y="12" width="36" height="40" rx="4" fill="var(--surface)" stroke="var(--success)" strokeWidth="2.5" />
            <path d="M23 32 L30 39 L42 25" stroke="var(--success)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
            <rect x="12" y="18" width="40" height="28" rx="5" fill="var(--surface)" stroke="var(--warning)" strokeWidth="2.5" />
            <circle cx="32" cy="32" r="6" fill="var(--warning)" />
          </svg>
        )}
      </motion.div>
      <p className="mt-3 font-[family-name:var(--font-display)] text-sm font-bold text-[var(--ink)]">
        {title}
      </p>
      {subtitle ? (
        <p className="mt-1 max-w-xs text-xs text-[var(--ink-secondary)]">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}

export function ParchiSlipHighlight({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { effectiveMode } = useMotion();
  return (
    <motion.div
      initial={effectiveMode === "OFF" ? false : { opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={`rounded-xl border border-dashed border-[var(--kkgs-brass)] bg-[#FFFDF7] p-3 ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function LowStockShelfPulse({ label = "LOW STOCK" }: { label?: string }) {
  const { effectiveMode } = useMotion();
  return (
    <motion.span
      animate={effectiveMode === "FULL" ? { opacity: [1, 0.45, 1] } : {}}
      transition={{ repeat: Infinity, duration: 1.3, ease: "easeInOut" }}
      className="inline-flex items-center rounded-md border border-[var(--kkgs-brass)] bg-[#FDF6E7] px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-[#92400E]"
    >
      {label}
    </motion.span>
  );
}

export function CartPopFeedback({
  count,
  children,
}: {
  count: number;
  children: React.ReactNode;
}) {
  const { effectiveMode } = useMotion();
  return (
    <motion.div
      key={count}
      initial={effectiveMode === "OFF" ? false : { scale: 0.92 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 20 }}
      className="inline-block"
    >
      {children}
    </motion.div>
  );
}

export function ChaiCupDoodle({
  label = "Chai Break · Garam Chai!",
}: {
  label?: string;
}) {
  const { effectiveMode } = useMotion();
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-[var(--kkgs-brass)] bg-[#FDF6E7] px-4 py-2.5">
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <motion.path
          d="M12 10 C12 7 15 6 14 3"
          stroke="#B8923A"
          strokeWidth="2"
          strokeLinecap="round"
          animate={effectiveMode === "FULL" ? { y: [0, -2, 0], opacity: [0.4, 1, 0.4] } : {}}
          transition={{ repeat: Infinity, duration: 1.6 }}
        />
        <motion.path
          d="M20 10 C20 7 23 6 22 3"
          stroke="#B8923A"
          strokeWidth="2"
          strokeLinecap="round"
          animate={effectiveMode === "FULL" ? { y: [0, -2, 0], opacity: [0.4, 1, 0.4] } : {}}
          transition={{ repeat: Infinity, duration: 1.6, delay: 0.4 }}
        />
        <rect x="8" y="13" width="18" height="14" rx="3" fill="#2C423F" />
        <path d="M26 16 H29 C31 16 31 22 29 22 H26" stroke="#2C423F" strokeWidth="2.5" />
        <line x1="6" y1="29" x2="28" y2="29" stroke="#B8923A" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <span className="text-xs font-bold text-[#7A5B12]">{label}</span>
    </div>
  );
}

export function OrderCelebrationBurst({ code }: { code: string }) {
  const { effectiveMode } = useMotion();
  return (
    <motion.div
      initial={effectiveMode === "OFF" ? false : { opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 320, damping: 20 }}
      className="rounded-2xl border border-[var(--success)] bg-[#E8F5EE] px-4 py-3 text-center"
    >
      <p className="font-[family-name:var(--font-display)] text-sm font-black text-[var(--success)]">
        Shukriya! Order #{code} Confirmed
      </p>
      <p className="text-xs text-[var(--kkgs-pine)]">
        Bismillah · Packing shuru ho gayi hai!
      </p>
    </motion.div>
  );
}

export function CouponTicketPeel({
  code,
  discountLabel,
}: {
  code: string;
  discountLabel: string;
}) {
  const { effectiveMode } = useMotion();
  return (
    <motion.div
      initial={effectiveMode === "OFF" ? false : { opacity: 0, rotateX: -35, scale: 0.94 }}
      animate={{ opacity: 1, rotateX: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 360, damping: 22 }}
      className="flex items-center justify-between rounded-xl border border-dashed border-[var(--kkgs-brass)] bg-[#FDF6E7] px-3 py-2 text-xs"
    >
      <span className="font-black tracking-wider text-[#7A5B12]">
        VOUCHER · {code.toUpperCase()}
      </span>
      <span className="rounded-md bg-[var(--success)] px-2 py-0.5 font-bold text-white">
        {discountLabel}
      </span>
    </motion.div>
  );
}

export function RashanThailaMeter({
  filledCount,
  targetCount = 5,
}: {
  filledCount: number;
  targetCount?: number;
}) {
  const safeTarget = Math.max(1, targetCount);
  const pct = Math.min(100, Math.round((filledCount / safeTarget) * 100));
  const { effectiveMode } = useMotion();

  const tone =
    pct === 0
      ? { bar: "bg-zinc-500", text: "text-zinc-400" }
      : pct < 50
        ? { bar: "bg-[var(--accent-orange)]", text: "text-[#FDBA74]" }
        : pct < 100
          ? { bar: "bg-amber-400", text: "text-amber-300" }
          : { bar: "bg-emerald-500", text: "text-emerald-400" };

  return (
    <div className="mt-2 space-y-1">
      <div className="flex items-center justify-between text-[11px] font-bold">
        <span className="text-zinc-300">
          Rashan Thaila Fill{filledCount > 0 ? ` (${filledCount}/${safeTarget})` : ""}
        </span>
        <span className={`transition-colors duration-300 ${tone.text}`}>{pct}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
        <motion.div
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={effectiveMode === "OFF" ? { duration: 0 } : { type: "spring", stiffness: 240, damping: 24 }}
          className={`h-full rounded-full transition-colors duration-300 ${tone.bar}`}
        />
      </div>
    </div>
  );
}

export function ThermalReceiptFeed({
  children,
}: {
  children: React.ReactNode;
}) {
  const { effectiveMode } = useMotion();
  return (
    <div className="overflow-hidden rounded-t-xl border-t-4 border-[var(--ink)] pt-1">
      <motion.div
        initial={effectiveMode === "OFF" ? false : { y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="rounded-b-xl border border-dashed border-[var(--line-strong)] bg-[#FFFDF9] p-4 shadow-sm"
      >
        {children}
      </motion.div>
    </div>
  );
}

export function ChangeDueCoinFan({ changePaisa }: { changePaisa: number }) {
  const { effectiveMode } = useMotion();
  if (changePaisa <= 0) return null;
  const rs = Math.round(changePaisa / 100);
  const notes = [500, 100, 50, 10].filter((n) => rs >= n);
  return (
    <div className="flex flex-wrap items-center gap-1.5 pt-1">
      {notes.map((n, idx) => (
        <motion.span
          key={n}
          initial={effectiveMode === "OFF" ? false : { y: -8, opacity: 0, rotate: -10 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          transition={{ delay: idx * 0.06, type: "spring", stiffness: 320 }}
          className="rounded-md border border-[var(--kkgs-brass)] bg-[#FDF6E7] px-2 py-0.5 text-[10px] font-black text-[#7A5B12]"
        >
          Rs {n}
        </motion.span>
      ))}
    </div>
  );
}

export function CopyAccountPill({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        if (typeof navigator !== "undefined" && navigator.clipboard) {
          void navigator.clipboard.writeText(value);
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="flex w-full items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3 py-2 text-left text-xs transition hover:border-[var(--kkgs-pine)]"
    >
      <span className="font-bold text-[var(--ink)]">
        {label}: <span className="font-mono">{value}</span>
      </span>
      <span className="rounded-full bg-[var(--kkgs-pine)] px-2 py-0.5 text-[10px] font-bold text-white">
        {copied ? "Copied ✓" : "Copy"}
      </span>
    </button>
  );
}

export function TimeOfDayGreeting() {
  const hour = new Date().getHours();
  const greeting =
    hour < 12
      ? "Subah Bakhair · Fresh Atta & Bread"
      : hour < 17
      ? "Dopahar · Mohalla Express Open"
      : hour < 21
      ? "Sham Ki Chai · Live Rashan Deals"
      : "Shab Bakhair · Schedule Tomorrow's Parchi";
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--kkgs-brass)]/50 bg-[#FDF6E7] px-3 py-1 text-[11px] font-bold text-[#7A5B12]">
      {greeting}
    </span>
  );
}

export function SwipeConfirmSlider({
  label,
  onConfirm,
}: {
  label: string;
  onConfirm: () => void;
}) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        if (done) return;
        setDone(true);
        onConfirm();
      }}
      className={`w-full rounded-xl px-4 py-2.5 text-xs font-black transition ${
        done
          ? "bg-[var(--success)] text-white"
          : "border border-[var(--kkgs-pine)] bg-[var(--muted-bg)] text-[var(--kkgs-pine)] hover:bg-[var(--kkgs-pine)] hover:text-white"
      }`}
    >
      {done ? "Confirmed ✓" : `${label} →`}
    </button>
  );
}

export function PinShakeDots({
  length,
  errorKey,
}: {
  length: number;
  errorKey: number;
}) {
  return (
    <motion.div
      key={errorKey}
      animate={errorKey > 0 ? { x: [0, -8, 8, -6, 6, 0] } : {}}
      transition={{ duration: 0.35 }}
      className="flex justify-center gap-3 py-2"
    >
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className={`h-3 w-3 rounded-full border ${
            i < length
              ? "border-[var(--kkgs-pine)] bg-[var(--kkgs-pine)]"
              : "border-[var(--line-strong)] bg-transparent"
          }`}
        />
      ))}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5 EYE-CATCHING BAZAAR MICROINTERACTIONS                                    */
/* -------------------------------------------------------------------------- */

export function MagneticTarazuCartBeam({ count }: { count: number }) {
  const { effectiveMode } = useMotion();
  return (
    <motion.div
      key={count}
      initial={effectiveMode === "OFF" ? false : { rotate: -14 }}
      animate={{ rotate: [0, 8, -3, 0] }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className="inline-flex items-center gap-1"
      aria-hidden="true"
    >
      <svg width="20" height="16" viewBox="0 0 20 16" fill="none">
        <line x1="2" y1="5" x2="18" y2="5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <line x1="10" y1="2" x2="10" y2="14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="3" cy="8" r="2" fill="#D94E28" />
        <circle cx="17" cy="8" r="2" fill="#D94E28" />
      </svg>
    </motion.div>
  );
}

export function RupeeCoin3DFlip({ label = "Rs" }: { label?: string }) {
  const { effectiveMode } = useMotion();
  return (
    <motion.span
      animate={effectiveMode === "FULL" ? { rotateY: [0, 360] } : {}}
      transition={{ repeat: Infinity, duration: 2.6, ease: "linear" }}
      style={{ display: "inline-flex", transformStyle: "preserve-3d" }}
      className="h-6 w-6 items-center justify-center rounded-full border-2 border-[#B88B38] bg-[#FDF6E7] text-[10px] font-black text-[#7A5B12] shadow-sm"
    >
      {label}
    </motion.span>
  );
}

export function ParchiNibBadge({ active }: { active: boolean }) {
  const { effectiveMode } = useMotion();
  return (
    <motion.span
      animate={active && effectiveMode === "FULL" ? { x: [0, 3, -1, 0], y: [0, -2, 0] } : {}}
      transition={{ repeat: Infinity, duration: 0.9 }}
      className="inline-flex items-center gap-1 rounded-full bg-[#FDF6E7] px-2.5 py-0.5 text-[10px] font-black text-[#7A5B12] border border-[#B88B38]/40"
    >
      ✒ {active ? "Transcribing Parchi..." : "Parchi Ready"}
    </motion.span>
  );
}

export function LivingShelfProductCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { effectiveMode } = useMotion();
  return (
    <motion.div
      whileHover={effectiveMode === "OFF" ? undefined : { y: -5, scale: 1.015 }}
      whileTap={effectiveMode === "OFF" ? undefined : { scale: 0.985 }}
      transition={{ type: "spring", stiffness: 360, damping: 24 }}
      className={`group relative overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] transition-shadow hover:border-[var(--kkgs-pine)] hover:shadow-md ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function ChaiInkBloomBadge({ label }: { label: string }) {
  const { effectiveMode } = useMotion();
  return (
    <motion.span
      initial={effectiveMode === "OFF" ? false : { scale: 0.85, opacity: 0.7 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 18 }}
      className="inline-flex items-center rounded-full border border-[var(--line)] bg-[var(--paper)] px-2 py-0.5 text-[10px] font-bold text-[var(--ink-secondary)]"
    >
      {label}
    </motion.span>
  );
}
