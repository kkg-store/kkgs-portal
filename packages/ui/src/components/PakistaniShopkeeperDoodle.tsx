"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { buildOtpEmailAscii } from "@dukaan/tokens/emailTemplates";
import { MOTION_EASE, MOTION_SPRING, PIXEL_FPS } from "../motion/tokens";
import { PixelSprite } from "../motion/MotionPrimitives";
import { useMotion } from "../motion/MotionProvider";

export type DoodleStatus =
  | "IDLE"
  | "VALID"
  | "ERROR"
  | "SENDING_OTP"
  | "VERIFY_OTP"
  | "VERIFYING_OTP"
  | "VERIFIED";

export function PakistaniShopkeeperDoodle({
  hideEyes = false,
  status = "IDLE",
  email = "owner@alnoor-dukaan.pk",
  purpose = "SIGN_IN",
}: {
  hideEyes?: boolean;
  status?: DoodleStatus;
  email?: string;
  purpose?: "SIGN_IN" | "SIGN_UP" | "RESET_PASSWORD";
}) {
  const { effectiveMode } = useMotion();
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (effectiveMode !== "FULL") return;
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.3) * 6;
      const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 5;
      setPupilOffset({
        x: Math.max(-4, Math.min(4, nx)),
        y: Math.max(-3, Math.min(3, ny)),
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [effectiveMode]);

  const paperLabel =
    status === "ERROR"
      ? "WRONG PASS ✗"
      : status === "VALID"
      ? "PASS OK ✓"
      : status === "SENDING_OTP"
      ? "SENDING OTP..."
      : status === "VERIFY_OTP"
      ? "ENTER 6 DIGITS"
      : status === "VERIFIED"
      ? "VERIFIED ✓"
      : "KKGS LEDGER";

  const paperBorder =
    status === "ERROR"
      ? "#E11D48"
      : status === "VALID" || status === "VERIFIED"
      ? "#10B981"
      : status === "SENDING_OTP" || status === "VERIFY_OTP"
      ? "#F59E0B"
      : "#3B82F6";

  const asciiEmail = buildOtpEmailAscii({
    recipientEmail: email || "owner@alnoor-dukaan.pk",
    code: "482910",
    purpose,
  });

  return (
    <div className="flex flex-col items-center justify-center space-y-5">
      <div className="relative flex flex-col items-center">
        {/* Animated Flying Mail Envelope during SENDING_OTP */}
        <AnimatePresence>
          {status === "SENDING_OTP" ? (
            <motion.div
              initial={{ opacity: 0, x: -30, y: 12, scale: 0.8 }}
              animate={{ opacity: 1, x: [0, 26, 48], y: [0, -18, -8], scale: 1.05 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.7, ease: MOTION_EASE.out }}
              className="mb-2 flex items-center gap-2 rounded-full border border-[var(--warning)] bg-[var(--surface)] px-3 py-1 text-xs font-mono text-[var(--warning)] shadow-[var(--shadow-md)]"
            >
              <PixelSprite name="envelope" size={18} fps={PIXEL_FPS.crisp} />
              <span>Dispatching ASCII OTP...</span>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Pakistani Shopkeeper SVG Doodle */}
        <motion.svg
          width="270"
          height="260"
          viewBox="0 0 270 260"
          animate={
            status === "ERROR" && effectiveMode === "FULL"
              ? { x: [0, -8, 8, -5, 5, 0] }
              : status === "VERIFIED" && effectiveMode === "FULL"
              ? { y: [0, -6, 0] }
              : undefined
          }
          transition={{ duration: 0.35 }}
          className="select-none drop-shadow-[0_16px_28px_rgba(0,0,0,0.6)]"
          aria-label="Pakistani shopkeeper character"
        >
          {/* Shalwar Kameez + Dark Blue Waistcoat */}
          <path
            d="M65 245 C65 185, 85 165, 135 165 C185 165, 205 185, 205 245 Z"
            fill="#1E293B"
            stroke="#3B82F6"
            strokeWidth="2"
          />
          {/* White Kameez Collar */}
          <path d="M115 165 L135 192 L155 165 Z" fill="#FAFAFA" />
          <line x1="135" y1="192" x2="135" y2="230" stroke="#A1A1AA" strokeWidth="2" />

          {/* Neck */}
          <rect x="122" y="142" width="26" height="26" rx="8" fill="#D8A47F" />

          {/* Face */}
          <ellipse cx="135" cy="108" rx="42" ry="46" fill="#E2B08A" stroke="#18181B" strokeWidth="2" />

          {/* Ears */}
          <circle cx="92" cy="110" r="8" fill="#D8A47F" />
          <circle cx="178" cy="110" r="8" fill="#D8A47F" />

          {/* Pakistani Topi / Cap (Charcoal with Gold/Blue Rim) */}
          <path
            d="M92 84 C92 48, 178 48, 178 84 Z"
            fill="#18181B"
            stroke="#F59E0B"
            strokeWidth="2"
          />
          <rect x="92" y="78" width="86" height="8" rx="3" fill="#27272A" stroke="#F59E0B" strokeWidth="1.5" />

          {/* Eyebrows */}
          <path d="M106 94 Q116 89 125 94" stroke="#18181B" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M145 94 Q154 89 164 94" stroke="#18181B" strokeWidth="3" fill="none" strokeLinecap="round" />

          {/* Eyes (Track Mouse Cursor) */}
          <ellipse cx="116" cy="106" rx="9" ry="7" fill="#FAFAFA" />
          <ellipse cx="154" cy="106" rx="9" ry="7" fill="#FAFAFA" />
          <motion.circle
            cx={116 + pupilOffset.x}
            cy={106 + pupilOffset.y}
            r="4"
            fill="#09090B"
          />
          <motion.circle
            cx={154 + pupilOffset.x}
            cy={106 + pupilOffset.y}
            r="4"
            fill="#09090B"
          />

          {/* Mustache & Neat Beard */}
          <path
            d="M114 126 Q135 120 156 126 Q148 134 135 130 Q122 134 114 126 Z"
            fill="#27272A"
          />
          <path
            d="M102 126 C105 152, 165 152, 168 126 C160 144, 110 144, 102 126 Z"
            fill="#27272A"
          />
          {/* Smile / Concern */}
          {status === "ERROR" ? (
            <path d="M126 137 Q135 132 144 137" stroke="#FAFAFA" strokeWidth="2" fill="none" strokeLinecap="round" />
          ) : (
            <path d="M125 134 Q135 141 145 134" stroke="#FAFAFA" strokeWidth="2" fill="none" strokeLinecap="round" />
          )}

          {/* Hands Covering Eyes when showPassword is ON (hideEyes=true) */}
          <motion.g
            initial={false}
            animate={
              hideEyes
                ? { y: 0, opacity: 1 }
                : { y: 46, opacity: 0 }
            }
            transition={MOTION_SPRING.snappy}
          >
            <rect x="97" y="94" width="32" height="22" rx="9" fill="#E2B08A" stroke="#18181B" strokeWidth="2" />
            <rect x="141" y="94" width="32" height="22" rx="9" fill="#E2B08A" stroke="#18181B" strokeWidth="2" />
          </motion.g>

          {/* Paper Held in Hand showing Password / OTP Status */}
          <motion.g
            animate={
              status === "ERROR" && effectiveMode === "FULL"
                ? { rotate: [-3, 3, -2, 0] }
                : { rotate: 0 }
            }
          >
            <rect
              x="162"
              y="168"
              width="98"
              height="62"
              rx="6"
              fill="#121215"
              stroke={paperBorder}
              strokeWidth="2.5"
            />
            <text
              x="211"
              y="194"
              textAnchor="middle"
              fill="#A1A1AA"
              fontSize="9"
              fontFamily="monospace"
            >
              STATUS PAPER
            </text>
            <text
              x="211"
              y="214"
              textAnchor="middle"
              fill={paperBorder}
              fontSize="11"
              fontWeight="bold"
              fontFamily="monospace"
            >
              {paperLabel}
            </text>
            {/* Hand holding the paper */}
            <circle cx="166" cy="202" r="10" fill="#D8A47F" stroke="#18181B" strokeWidth="1.5" />
          </motion.g>
        </motion.svg>

        <p className="mt-1 text-center text-xs text-[var(--ink-secondary)]">
          {hideEyes
            ? "Eyes covered while password is visible!"
            : "Move cursor — shopkeeper watches your ledger"}
        </p>
      </div>

      {/* Animated Custom ASCII Email Template Preview during OTP */}
      <AnimatePresence>
        {status === "SENDING_OTP" || status === "VERIFY_OTP" || status === "VERIFYING_OTP" ? (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-sm rounded-xl border border-[var(--primary)]/50 bg-[var(--surface)] p-3 shadow-[var(--shadow-md)]"
          >
            <div className="mb-1.5 flex items-center justify-between text-[10px] font-mono text-[var(--primary)]">
              <span>CUSTOM ASCII EMAIL TEMPLATE</span>
              <span>{asciiEmail.subject.slice(0, 22)}...</span>
            </div>
            <pre
              dir="ltr"
              className="overflow-x-auto font-mono text-[10px] leading-snug text-[var(--ink)]"
            >
              {asciiEmail.asciiLines.join("\n")}
            </pre>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
