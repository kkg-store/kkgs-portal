"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, RefreshCw, WifiOff, AlertTriangle } from "lucide-react";
import { PIXEL_SPRITES, type PixelSpriteName, type PixelRect } from "@dukaan/tokens/sprites";
import { MOTION_DURATION, MOTION_EASE, MOTION_SPRING, PIXEL_FPS } from "./tokens";
import { resolveTransition, useMotion } from "./MotionProvider";

const SPRITE_COLORS: Record<PixelRect["fill"], string> = {
  pine: "#2C423F",
  slate: "#4C5B61",
  brass: "#B8923A",
  success: "#2F7A5C",
  paper: "#F6F7F6",
};

export function PixelSprite({
  name,
  size = 24,
  fps = PIXEL_FPS.active,
  animate = true,
  className = "",
}: {
  name: PixelSpriteName;
  size?: number;
  fps?: number;
  animate?: boolean;
  className?: string;
}) {
  const { effectiveMode, showDecorativeArt, isRtl } = useMotion();
  const frames = PIXEL_SPRITES[name] ?? PIXEL_SPRITES.ledger;
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    if (!animate || effectiveMode !== "FULL" || frames.length <= 1) {
      setFrameIndex(0);
      return;
    }
    const interval = Math.max(60, Math.round(1000 / fps));
    const timer = window.setInterval(() => {
      setFrameIndex((i) => (i + 1) % frames.length);
    }, interval);
    return () => window.clearInterval(timer);
  }, [animate, effectiveMode, fps, frames.length]);

  if (!showDecorativeArt) return null;

  const rects = frames[frameIndex] ?? frames[0]!;
  const flipRtl = name === "motorcycle" && isRtl ? "scaleX(-1)" : undefined;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{ transform: flipRtl }}
      className={`inline-block shrink-0 ${className}`}
    >
      {rects.map((r, idx) => (
        <rect
          key={idx}
          x={r.x}
          y={r.y}
          width={r.w}
          height={r.h}
          fill={SPRITE_COLORS[r.fill]}
        />
      ))}
    </svg>
  );
}

export function AsciiArt({ lines, label }: { lines: string[]; label: string }) {
  return (
    <pre
      aria-label={label}
      dir="ltr"
      className="inline-block select-none overflow-x-auto font-mono text-xs leading-tight text-[var(--kkgs-pine)]"
    >
      {lines.join("\n")}
    </pre>
  );
}

export function PixelLoader({ className = "" }: { className?: string }) {
  const { effectiveMode } = useMotion();
  if (effectiveMode === "OFF") {
    return (
      <span
        aria-label="Loading"
        className={`inline-block h-2 w-2 bg-[var(--kkgs-pine)] ${className}`}
      />
    );
  }
  return (
    <span
      aria-label="Loading"
      className={`inline-flex items-center gap-1 ${className}`}
    >
      <span className="pixel-dot-1 inline-block h-1.5 w-1.5 bg-[var(--kkgs-pine)]" />
      <span className="pixel-dot-2 inline-block h-1.5 w-1.5 bg-[var(--kkgs-slate)]" />
      <span className="pixel-dot-3 inline-block h-1.5 w-1.5 bg-[var(--warning)]" />
    </span>
  );
}

export function Skeleton({ className = "h-4 w-full" }: { className?: string }) {
  const { effectiveMode } = useMotion();
  if (effectiveMode === "OFF") {
    return (
      <div
        aria-hidden="true"
        className={`rounded border border-[var(--line)] bg-[var(--muted-bg)] ${className}`}
      />
    );
  }
  if (effectiveMode === "REDUCED") {
    return (
      <div
        aria-hidden="true"
        className={`animate-pulse rounded border border-[var(--line)] bg-[var(--muted-bg)] ${className}`}
      />
    );
  }
  return (
    <div
      aria-hidden="true"
      className={`skeleton-shimmer rounded border border-[var(--line)] ${className}`}
    />
  );
}

export function SkeletonStatRow() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4"
        >
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-3 h-7 w-32" />
          <Skeleton className="mt-2 h-3 w-20" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 6 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]">
      <div className="border-b border-[var(--line)] bg-[var(--paper)] px-4 py-3">
        <Skeleton className="h-4 w-48" />
      </div>
      <div className="divide-y divide-[var(--line)]">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-3">
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="ms-auto h-4 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AnimatedMoney({
  paisa,
  className = "",
}: {
  paisa: number | bigint;
  className?: string;
}) {
  const { effectiveMode } = useMotion();
  const target = Number(paisa);
  const [display, setDisplay] = useState(target);
  const prevRef = useRef(target);

  useEffect(() => {
    if (effectiveMode !== "FULL") {
      setDisplay(target);
      prevRef.current = target;
      return;
    }
    const start = prevRef.current;
    const diff = target - start;
    if (diff === 0) return;

    const startTime = performance.now();
    const duration = 380;
    let rafId = 0;

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + diff * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        prevRef.current = target;
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, effectiveMode]);

  const abs = Math.abs(display);
  const rupees = Math.floor(abs / 100);
  const rem = abs % 100;
  const formatted = `${display < 0 ? "-" : ""}Rs ${rupees.toLocaleString("en-PK")}${
    rem > 0 ? `.${String(rem).padStart(2, "0")}` : ""
  }`;

  return <span className={`tabular-nums ${className}`}>{formatted}</span>;
}

export function PaidStamp({
  visible,
  label = "PAID",
}: {
  visible: boolean;
  label?: string;
}) {
  const { effectiveMode } = useMotion();

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          initial={
            effectiveMode === "FULL"
              ? { scale: 2.1, opacity: 0, rotate: -14 }
              : { opacity: 0 }
          }
          animate={
            effectiveMode === "FULL"
              ? { scale: 1, opacity: 1, rotate: -6 }
              : { opacity: 1, rotate: -6 }
          }
          exit={{ opacity: 0, scale: 0.9 }}
          transition={resolveTransition(effectiveMode, {
            duration: 0.28,
            ease: MOTION_EASE.stamp,
          })}
          className="inline-block select-none rounded border-[3px] border-[var(--success)] bg-[var(--success-bg)]/90 px-3 py-1 font-mono text-sm font-bold tracking-widest text-[var(--success)] shadow-sm"
        >
          {label}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function ConfirmHold({
  onConfirm,
  label,
  holdingLabel = "Keep holding...",
  holdMs = 1200,
  tone = "danger",
  disabled = false,
}: {
  onConfirm: () => void;
  label: string;
  holdingLabel?: string;
  holdMs?: number;
  tone?: "danger" | "pine";
  disabled?: boolean;
}) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [hint, setHint] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  const stopHold = (completed: boolean) => {
    if (timerRef.current) {
      cancelAnimationFrame(timerRef.current);
      timerRef.current = null;
    }
    setHolding(false);
    setProgress(0);
    if (!completed) {
      setHint("Keep holding to confirm");
      window.setTimeout(() => setHint(null), 1500);
    }
  };

  const startHold = () => {
    if (disabled || holding) return;
    setHint(null);
    setHolding(true);
    startRef.current = performance.now();

    const tick = (now: number) => {
      const pct = Math.min(1, (now - startRef.current) / holdMs);
      setProgress(pct);
      if (pct >= 1) {
        if (typeof navigator !== "undefined" && "vibrate" in navigator) {
          navigator.vibrate?.(25);
        }
        stopHold(true);
        onConfirm();
      } else {
        timerRef.current = requestAnimationFrame(tick);
      }
    };
    timerRef.current = requestAnimationFrame(tick);
  };

  const borderCol =
    tone === "danger" ? "border-[var(--danger)] text-[var(--danger)]" : "border-[var(--kkgs-pine)] text-[var(--kkgs-pine)]";
  const fillCol =
    tone === "danger" ? "bg-[var(--danger)]/15" : "bg-[var(--kkgs-pine)]/15";

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={disabled}
        onPointerDown={startHold}
        onPointerUp={() => holding && stopHold(false)}
        onPointerLeave={() => holding && stopHold(false)}
        onKeyDown={(e) => {
          if ((e.key === " " || e.key === "Enter") && !e.repeat) {
            e.preventDefault();
            startHold();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === " " || e.key === "Enter") {
            holding && stopHold(false);
          }
        }}
        className={`relative overflow-hidden rounded-lg border bg-[var(--surface)] px-4 py-2 text-sm font-semibold transition-transform select-none disabled:opacity-50 ${borderCol} ${
          holding ? "scale-[0.985]" : ""
        }`}
      >
        <span
          aria-hidden="true"
          style={{ transform: `scaleX(${progress})`, transformOrigin: "left" }}
          className={`pointer-events-none absolute inset-0 transition-none ${fillCol}`}
        />
        <span className="relative z-10">{holding ? holdingLabel : label}</span>
      </button>
      {hint ? (
        <span aria-live="polite" className="text-[11px] text-[var(--ink-muted)]">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

export function PageTransition({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { effectiveMode } = useMotion();
  return (
    <motion.div
      initial={effectiveMode === "FULL" ? { opacity: 0, y: 10 } : { opacity: 0 }}
      animate={{ opacity: 1, y: 0 }}
      transition={resolveTransition(effectiveMode, {
        duration: MOTION_DURATION.base,
        ease: MOTION_EASE.out,
      })}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export type SyncStatus = "OFFLINE" | "SYNCING" | "SYNCED" | "NEEDS_ATTENTION";

export function SyncPill({ status }: { status: SyncStatus }) {
  const { effectiveMode } = useMotion();
  const cfg: Record<
    SyncStatus,
    { label: string; cls: string; icon: React.ReactNode }
  > = {
    OFFLINE: {
      label: "Saved on this device",
      cls: "border-[var(--line-strong)] bg-[var(--muted-bg)] text-[var(--ink-secondary)]",
      icon: <WifiOff className="h-3.5 w-3.5" strokeWidth={1.75} />,
    },
    SYNCING: {
      label: "Syncing",
      cls: "border-[var(--kkgs-pine)]/30 bg-[var(--accent-soft)] text-[var(--kkgs-pine)]",
      icon: <RefreshCw className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />,
    },
    SYNCED: {
      label: "Synced",
      cls: "border-[var(--success)]/30 bg-[var(--success-bg)] text-[var(--success)]",
      icon: <Check className="h-3.5 w-3.5" strokeWidth={1.75} />,
    },
    NEEDS_ATTENTION: {
      label: "Needs attention",
      cls: "border-[var(--warning)]/50 bg-[var(--warning-bg)] text-[var(--warning)]",
      icon: <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.75} />,
    },
  };
  const current = cfg[status];

  return (
    <motion.span
      layout={effectiveMode === "FULL"}
      transition={resolveTransition(effectiveMode, MOTION_SPRING.snappy)}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${current.cls}`}
    >
      {current.icon}
      <span>{current.label}</span>
    </motion.span>
  );
}

export function AppPreloader({
  shopName = "Dukaan Portal",
  ready = true,
}: {
  shopName?: string;
  ready?: boolean;
}) {
  const { effectiveMode } = useMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (ready) return;
    const showTimer = window.setTimeout(() => setVisible(true), 180);
    const maxTimer = window.setTimeout(() => setVisible(false), 1100);
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(maxTimer);
    };
  }, [ready]);

  return (
    <AnimatePresence>
      {visible && !ready ? (
        <motion.div
          style={{ zIndex: 70 }}
          initial={{ opacity: 1 }}
          exit={
            effectiveMode === "FULL"
              ? { opacity: 0, y: -12 }
              : { opacity: 0 }
          }
          transition={resolveTransition(effectiveMode, {
            duration: 0.35,
            ease: MOTION_EASE.out,
          })}
          className="pointer-events-none fixed inset-0 flex flex-col items-center justify-center bg-[var(--paper)]"
        >
          <PixelSprite name="ledger" size={36} fps={PIXEL_FPS.crisp} />
          <h2 className="mt-3 text-lg font-bold text-[var(--kkgs-pine)]">
            {shopName}
          </h2>
          <div className="mt-3 h-1.5 w-36 border border-[var(--kkgs-pine)] bg-[var(--surface)] p-0.5">
            <div className="h-full w-2/3 bg-[var(--kkgs-pine)]" />
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function MagneticSpotlightCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { effectiveMode } = useMotion();
  const [pos, setPos] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  return (
    <motion.div
      whileHover={effectiveMode === "FULL" ? { y: -4, scale: 1.01 } : undefined}
      transition={resolveTransition(effectiveMode, MOTION_SPRING.snappy)}
      onPointerMove={(e) => {
        if (effectiveMode !== "FULL") return;
        const rect = e.currentTarget.getBoundingClientRect();
        setPos({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          active: true,
        });
      }}
      onPointerLeave={() => setPos((p) => ({ ...p, active: false }))}
      className={`relative overflow-hidden ${className}`}
    >
      {effectiveMode === "FULL" && pos.active ? (
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(240px circle at ${pos.x}px ${pos.y}px, rgba(59, 130, 246, 0.2), rgba(16, 185, 129, 0.09) 45%, transparent 75%)`,
          }}
          className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-200"
        />
      ) : null}
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

export function KineticTicker({
  items,
  className = "",
}: {
  items: string[];
  className?: string;
}) {
  const { effectiveMode } = useMotion();
  const [paused, setPaused] = useState(false);

  if (effectiveMode !== "FULL") {
    return (
      <div
        className={`flex flex-wrap items-center justify-center gap-4 border-y border-[var(--line)] bg-[var(--surface)]/80 px-4 py-2.5 text-xs text-[var(--ink-secondary)] ${className}`}
      >
        {items.slice(0, 4).map((item) => (
          <span key={item} className="font-mono">
            · {item}
          </span>
        ))}
      </div>
    );
  }

  const doubled = [...items, ...items];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`overflow-hidden border-y border-[var(--line)] bg-[var(--surface)]/80 py-2.5 backdrop-blur-sm ${className}`}
    >
      <motion.div
        animate={paused ? undefined : { x: ["0%", "-50%"] }}
        transition={{ duration: 26, ease: "linear", repeat: Infinity }}
        className="flex w-max items-center gap-8 whitespace-nowrap font-mono text-xs text-[var(--ink-secondary)]"
      >
        {doubled.map((item, idx) => (
          <span key={`${item}-${idx}`} className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--brass-light)]" />
            <span>{item}</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export function KineticHeadline({
  text,
  accentText,
  className = "",
}: {
  text: string;
  accentText?: string;
  className?: string;
}) {
  const { effectiveMode } = useMotion();
  const words = text.split(" ");

  if (effectiveMode !== "FULL") {
    return (
      <h1 className={className}>
        {text}{" "}
        {accentText ? (
          <span className="bg-gradient-to-r from-[#3B82F6] via-[#10B981] to-[#F59E0B] bg-clip-text text-transparent">
            {accentText}
          </span>
        ) : null}
      </h1>
    );
  }

  return (
    <h1 className={className}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: idx * 0.045, ease: MOTION_EASE.out }}
          className="inline-block me-2"
        >
          {word}
        </motion.span>
      ))}
      {accentText ? (
        <motion.span
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.4,
            delay: words.length * 0.045,
            ease: MOTION_EASE.out,
          }}
          className="inline-block bg-gradient-to-r from-[#3B82F6] via-[#10B981] to-[#F59E0B] bg-clip-text text-transparent"
        >
          {accentText}
        </motion.span>
      ) : null}
    </h1>
  );
}

export function FloatingPixelOrbit() {
  const { effectiveMode, showDecorativeArt } = useMotion();
  if (!showDecorativeArt) return null;

  return (
    <div className="flex items-center gap-3">
      {(["ledger", "coin", "motorcycle", "ledger-spark"] as const).map(
        (sprite, idx) => (
          <motion.div
            key={sprite}
            animate={
              effectiveMode === "FULL"
                ? { y: [0, -6, 0], rotate: [0, idx % 2 === 0 ? 4 : -4, 0] }
                : undefined
            }
            transition={{
              duration: 2.6 + idx * 0.35,
              repeat: Infinity,
              ease: "easeInOut",
              delay: idx * 0.25,
            }}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line-strong)] bg-[var(--surface)]/90 shadow-[var(--shadow-sm)]"
          >
            <PixelSprite name={sprite} size={22} fps={PIXEL_FPS.active} />
          </motion.div>
        )
      )}
    </div>
  );
}
