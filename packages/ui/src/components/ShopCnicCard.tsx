"use client";

import React from "react";
import { motion } from "motion/react";
import { MOTION_SPRING } from "../motion/tokens";
import { useMotion } from "../motion/MotionProvider";

export type CnicRole = "OWNER" | "ADMIN" | "MANAGER" | "STAFF" | "CUSTOMER";

interface RoleTheme {
  label: string;
  labelUr: string;
  headerBg: string;
  accentColor: string;
  badgeBg: string;
  badgeText: string;
  cardBg: string;
  codePrefix: string;
}

const ROLE_THEMES: Record<CnicRole, RoleTheme> = {
  OWNER: {
    label: "Shop Owner",
    labelUr: "مالکِ دکان",
    headerBg: "bg-[#2C423F]",
    accentColor: "#B8923A",
    badgeBg: "bg-[#B8923A]/20 border-[#B8923A]/50",
    badgeText: "text-[#7A5B12]",
    cardBg: "bg-gradient-to-br from-[#FAF9F4] via-[#FFFFFF] to-[#F1EDE0]",
    codePrefix: "42101",
  },
  ADMIN: {
    label: "System Admin",
    labelUr: "سسٹم ایڈمن",
    headerBg: "bg-[#1E293B]",
    accentColor: "#2F7A5C",
    badgeBg: "bg-[#2F7A5C]/15 border-[#2F7A5C]/40",
    badgeText: "text-[#1E523D]",
    cardBg: "bg-gradient-to-br from-[#F4F7F9] via-[#FFFFFF] to-[#E9EFF3]",
    codePrefix: "42100",
  },
  MANAGER: {
    label: "Store Manager",
    labelUr: "مینیجر",
    headerBg: "bg-[#233532]",
    accentColor: "#4C5B61",
    badgeBg: "bg-[#4C5B61]/15 border-[#4C5B61]/40",
    badgeText: "text-[#323E42]",
    cardBg: "bg-gradient-to-br from-[#F4F6F6] via-[#FFFFFF] to-[#E6ECEB]",
    codePrefix: "42102",
  },
  STAFF: {
    label: "Counter / Rider Staff",
    labelUr: "عملہ",
    headerBg: "bg-[#7A5B12]",
    accentColor: "#2C423F",
    badgeBg: "bg-[#B8923A]/15 border-[#B8923A]/40",
    badgeText: "text-[#7A5B12]",
    cardBg: "bg-gradient-to-br from-[#FDFBF6] via-[#FFFFFF] to-[#F5EFE0]",
    codePrefix: "42103",
  },
  CUSTOMER: {
    label: "Khata & Rashan Member",
    labelUr: "کسٹمر کارڈ",
    headerBg: "bg-[#2F7A5C]",
    accentColor: "#2C423F",
    badgeBg: "bg-[#2F7A5C]/15 border-[#2F7A5C]/40",
    badgeText: "text-[#2F7A5C]",
    cardBg: "bg-gradient-to-br from-[#F4FAF7] via-[#FFFFFF] to-[#E4F2EB]",
    codePrefix: "42109",
  },
};

export function ShopCnicCard({
  role,
  holderName,
  shopName = "Kamran Karyana General Store (KKGS)",
  idNumber,
  subtitle,
  issuedAt = "2026-01-01",
  expiresAt = "2030-12-31",
}: {
  role: CnicRole;
  holderName: string;
  shopName?: string;
  idNumber?: string;
  subtitle?: string;
  issuedAt?: string;
  expiresAt?: string;
}) {
  const { effectiveMode } = useMotion();
  const theme = ROLE_THEMES[role];
  const formattedId = idNumber ?? `${theme.codePrefix}-8849201-${role.length}`;
  const initials = holderName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <motion.div
      whileHover={effectiveMode === "FULL" ? { y: -3, scale: 1.01 } : undefined}
      transition={MOTION_SPRING.snappy}
      className={`relative w-full max-w-sm overflow-hidden rounded-2xl border border-[var(--line-strong)] shadow-[var(--shadow-md)] ${theme.cardBg}`}
    >
      {/* Top CNIC-style Header Strip */}
      <div className={`flex items-center justify-between px-4 py-2 text-white ${theme.headerBg}`}>
        <div className="flex items-center gap-2">
          <span
            className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/40 text-[10px] font-black"
            style={{ backgroundColor: theme.accentColor }}
          >
            ★
          </span>
          <div className="leading-tight">
            <p className="text-[10px] font-bold tracking-wider uppercase">
              {shopName}
            </p>
            <p className="text-[9px] opacity-80">Digital Dukaan Identity Card</p>
          </div>
        </div>
        <span className="font-mono text-[10px] font-bold tracking-widest uppercase">
          {role}
        </span>
      </div>

      {/* Body */}
      <div className="relative p-4">
        {/* Subtle guilloche / ledger watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.04] bg-[radial-gradient(circle_at_80%_20%,#2C423F_1px,transparent_1px)] [background-size:12px_12px]"
        />

        <div className="relative flex items-start justify-between gap-3">
          {/* Left: Chip + Holder Details */}
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-center gap-2">
              {/* Smart-card gold chip */}
              <svg width="28" height="20" viewBox="0 0 28 20" fill="none" aria-hidden="true">
                <rect x="1" y="1" width="26" height="18" rx="3" fill="#E6C875" stroke="#9B7B26" strokeWidth="1.2" />
                <line x1="9" y1="1" x2="9" y2="19" stroke="#9B7B26" strokeWidth="1" />
                <line x1="19" y1="1" x2="19" y2="19" stroke="#9B7B26" strokeWidth="1" />
                <line x1="1" y1="10" x2="27" y2="10" stroke="#9B7B26" strokeWidth="1" />
              </svg>
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${theme.badgeBg} ${theme.badgeText}`}
              >
                {theme.label} · {theme.labelUr}
              </span>
            </div>

            <div>
              <p className="text-[9px] font-semibold tracking-wider text-[var(--ink-muted)] uppercase">
                Name
              </p>
              <p className="truncate font-[family-name:var(--font-display)] text-sm font-bold text-[var(--ink)]">
                {holderName}
              </p>
              {subtitle ? (
                <p className="truncate text-[11px] text-[var(--ink-secondary)]">
                  {subtitle}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <div>
                <p className="text-[8px] font-semibold tracking-wider text-[var(--ink-muted)] uppercase">
                  Dukaan ID
                </p>
                <p className="font-mono text-[11px] font-bold tabular-nums text-[var(--ink)]">
                  {formattedId}
                </p>
              </div>
              <div>
                <p className="text-[8px] font-semibold tracking-wider text-[var(--ink-muted)] uppercase">
                  Valid Thru
                </p>
                <p className="font-mono text-[10px] text-[var(--ink-secondary)]">
                  {issuedAt.slice(0, 4)} – {expiresAt.slice(0, 4)}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Photo Frame & Barcode */}
          <div className="flex shrink-0 flex-col items-center gap-1.5">
            <div className="flex h-16 w-14 items-center justify-center rounded-lg border-2 border-[var(--line-strong)] bg-[var(--paper)] font-[family-name:var(--font-display)] text-base font-extrabold text-[var(--kkgs-pine)] shadow-inner">
              {initials || "ID"}
            </div>
            <div className="flex items-end gap-[1.5px]" aria-hidden="true">
              {[8, 12, 6, 12, 9, 12, 7, 11, 12].map((h, i) => (
                <span
                  key={i}
                  style={{ height: `${h}px` }}
                  className="inline-block w-[2px] bg-[var(--ink)]/70"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
