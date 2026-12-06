"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Sparkles, X } from "lucide-react";
import { MOTION_DURATION, MOTION_EASE } from "../motion/tokens";
import { resolveTransition, useMotion } from "../motion/MotionProvider";

export function LiveEventTopBanner({
  isLive = true,
  badge = "LIVE SALE",
  title = "Jumma & Monthly Rashan Mela — Up to 10% OFF + Free Mohalla Delivery",
  couponCode = "KKGS10",
  ctaHref = "/s/kkgs",
  ctaLabel = "Shop Now",
}: {
  isLive?: boolean;
  badge?: string;
  title?: string;
  couponCode?: string;
  ctaHref?: string;
  ctaLabel?: string;
}) {
  const { effectiveMode } = useMotion();
  const [dismissed, setDismissed] = useState(false);

  if (!isLive || dismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        role="region"
        aria-label="Live shop event"
        initial={effectiveMode === "FULL" ? { y: -24, opacity: 0 } : { opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -24, opacity: 0 }}
        transition={resolveTransition(effectiveMode, {
          duration: MOTION_DURATION.base,
          ease: MOTION_EASE.out,
        })}
        className="relative overflow-hidden border-b border-[var(--kkgs-pine)]/30 bg-gradient-to-r from-[#2C423F] via-[#2F7A5C] to-[#2C423F] px-4 py-2 text-white"
      >
        {effectiveMode === "FULL" ? (
          <motion.div
            aria-hidden="true"
            animate={{ x: ["-100%", "200%"] }}
            transition={{ repeat: Infinity, duration: 4.5, ease: "linear" }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent"
          />
        ) : null}

        <div className="relative mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B8923A] px-2.5 py-0.5 font-mono text-[10px] font-extrabold tracking-wider text-white uppercase">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
            {badge}
          </span>
          <span className="inline-flex items-center gap-1 font-medium">
            <Sparkles className="h-3.5 w-3.5 text-[#F5D67B]" />
            {title}
          </span>
          {couponCode ? (
            <span className="rounded border border-white/35 bg-white/15 px-2 py-0.5 font-mono text-[11px] font-bold">
              Code: {couponCode}
            </span>
          ) : null}
          {ctaHref ? (
            <a
              href={ctaHref}
              className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#2C423F] transition hover:bg-[#FAF8F2]"
            >
              {ctaLabel} &rarr;
            </a>
          ) : null}
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss event banner"
            className="ms-2 rounded p-0.5 text-white/80 hover:bg-white/15 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
