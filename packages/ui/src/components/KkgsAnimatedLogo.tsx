"use client";

import React from "react";
import { motion } from "motion/react";
import { MOTION_EASE, MOTION_SPRING } from "../motion/tokens";
import { useMotion } from "../motion/MotionProvider";

export function KkgsAnimatedLogo({
  size = "md",
  showFullName = true,
  className = "",
}: {
  size?: "sm" | "md" | "lg";
  showFullName?: boolean;
  className?: string;
}) {
  const { effectiveMode } = useMotion();
  const boxPx = size === "sm" ? 30 : size === "lg" ? 44 : 36;

  return (
    <motion.div
      whileHover={effectiveMode === "FULL" ? { scale: 1.03 } : undefined}
      transition={MOTION_SPRING.snappy}
      className={`inline-flex items-center gap-2.5 select-none ${className}`}
    >
      <motion.svg
        width={boxPx}
        height={boxPx}
        viewBox="0 0 64 64"
        aria-hidden="true"
        initial={effectiveMode === "FULL" ? { rotate: -6, scale: 0.9 } : undefined}
        animate={{ rotate: 0, scale: 1 }}
        transition={MOTION_SPRING.snappy}
        className="shrink-0 drop-shadow-xs"
      >
        <rect width="64" height="64" rx="14" fill="#2C423F" />
        <motion.rect
          x="5"
          y="5"
          width="54"
          height="54"
          rx="10"
          fill="none"
          stroke="#B8923A"
          strokeWidth="2.5"
          initial={effectiveMode === "FULL" ? { pathLength: 0.2 } : undefined}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.7, ease: MOTION_EASE.out }}
        />
        <text
          x="32"
          y="39"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontSize="18"
          fontWeight="900"
          letterSpacing="1"
          fill="#FFFFFF"
        >
          KKGS
        </text>
        <motion.rect
          x="18"
          y="45"
          width="28"
          height="3.5"
          rx="1.75"
          fill="#2F7A5C"
          animate={
            effectiveMode === "FULL"
              ? { scaleX: [0.7, 1, 0.7] }
              : undefined
          }
          transition={{ repeat: Infinity, duration: 2.6, ease: "easeInOut" }}
          style={{ transformOrigin: "32px 46.75px" }}
        />
      </motion.svg>

      {showFullName ? (
        <div className="leading-tight">
          <span className="block font-[family-name:var(--font-display)] text-sm font-extrabold tracking-tight text-[var(--kkgs-pine)]">
            KKGS
          </span>
          <span className="block text-[10px] font-medium text-[var(--ink-secondary)]">
            Kamran Karyana General Store
          </span>
        </div>
      ) : null}
    </motion.div>
  );
}
