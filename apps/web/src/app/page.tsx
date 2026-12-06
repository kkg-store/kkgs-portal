"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring } from "motion/react";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Calculator,
  ClipboardList,
  Lock,
  PackageCheck,
  Palette,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
  UserCheck,
} from "lucide-react";
import {
  AnimatedMoney,
  Button,
  FloatingPixelOrbit,
  KineticHeadline,
  KineticTicker,
  LanguageSwitcher,
  MagneticSpotlightCard,
  MOTION_EASE,
  PaperPineShaderBackground,
  PIXEL_FPS,
  PixelSprite,
  StatusPill,
  SyncPill,
  useMotion,
} from "@dukaan/ui";
import { AiCopilotDrawer } from "../components/AiCopilotDrawer";

const SURFACES = [
  {
    href: "/app",
    title: "Backoffice Command",
    subtitle: "Owner · Manager · Accountant",
    desc: "KPI pulse, Khata, FEFO inventory, payroll, reports, and AI Copilot.",
    sprite: "ledger" as const,
    icon: <Store className="h-4 w-4 text-[var(--kkgs-pine)]" />,
    tag: "CORE",
  },
  {
    href: "/counter",
    title: "Counter POS",
    subtitle: "Offline-First Cashier",
    desc: "Barcode wedge, Rs-ka-maal loose weight, split pay & 80mm thermal receipts.",
    sprite: "coin" as const,
    icon: <Calculator className="h-4 w-4 text-[var(--brass-light)]" />,
    tag: "F1–F10",
  },
  {
    href: "/app/khata",
    title: "Khata Ledger",
    subtitle: "SHA-256 Hash-Chained",
    desc: "Append-only Udhaar & Paise Mile, ageing chase list, and PAID stamps.",
    sprite: "ledger-spark" as const,
    icon: <BookOpen className="h-4 w-4 text-[var(--kkgs-pine)]" />,
    tag: "I1",
  },
  {
    href: "/s/al-noor",
    title: "Public Storefront",
    subtitle: "Mohalla Online Shop",
    desc: "Today's Rates Board (S05), EN/UR search, COD checkout & AI helper.",
    sprite: "shop-front" as const,
    icon: <ShoppingBagIcon />,
    tag: "S05",
  },
  {
    href: "/pack",
    title: "Packer Queue",
    subtitle: "Stockroom Fulfillment",
    desc: "Shelf-ordered pick lists, barcode verify & 10-min substitution chat (S03).",
    sprite: "box" as const,
    icon: <PackageCheck className="h-4 w-4 text-[var(--brass-light)]" />,
    tag: "S03",
  },
  {
    href: "/rider",
    title: "Rider PWA",
    subtitle: "One-Handed 52px UI",
    desc: "Sunlit task cards, 4-digit POD verification (S16) & COD handover (S15).",
    sprite: "motorcycle" as const,
    icon: <Truck className="h-4 w-4 text-[var(--kkgs-pine)]" />,
    tag: "S16",
  },
  {
    href: "/me",
    title: "Customer Portal",
    subtitle: "Hisaab Ka Aaina (S14)",
    desc: "Verified Khata mirror, Rashan lists (S01), and household caps (S25).",
    sprite: "check" as const,
    icon: <UserCheck className="h-4 w-4 text-[var(--kkgs-pine)]" />,
    tag: "S14",
  },
  {
    href: "/app/orders",
    title: "Orders & WhatsApp",
    subtitle: "Kanban + S26 Parser",
    desc: "Live order orchestration & Roman Urdu WhatsApp message parser.",
    sprite: "envelope" as const,
    icon: <ClipboardList className="h-4 w-4 text-[var(--brass-light)]" />,
    tag: "S26",
  },
  {
    href: "/admin",
    title: "Super Admin & Gallery",
    subtitle: "Zero-Snooping Ops",
    desc: "Expiring Support Access, Discord PII scrubber & Design System.",
    sprite: "key" as const,
    icon: <ShieldCheck className="h-4 w-4 text-[var(--kkgs-pine)]" />,
    tag: "ADMIN",
  },
];

function ShoppingBagIcon() {
  return <Store className="h-4 w-4 text-[var(--kkgs-pine)]" />;
}

export default function PortalRootPage() {
  const { effectiveMode, openDebugPanel } = useMotion();
  const [aiOpen, setAiOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 28 });

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <PaperPineShaderBackground variant="landing" />

      {/* Scroll Progress Hairline */}
      <motion.div
        style={{ scaleX, transformOrigin: "left" }}
        className="fixed inset-x-0 top-0 z-50 h-[3px] bg-gradient-to-r from-[var(--kkgs-pine)] via-[var(--brass-light)] to-[var(--success)]"
      />

      {/* Top Glass Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--paper)]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-3.5">
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={effectiveMode === "FULL" ? { rotate: [0, -6, 6, 0] } : undefined}
              transition={{ duration: 0.35 }}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]"
            >
              <PixelSprite name="shop-front" size={22} fps={PIXEL_FPS.idle} />
            </motion.div>
            <div>
              <span className="font-[family-name:var(--font-pixel)] text-lg font-bold tracking-tight text-[var(--ink)]">
                KKGS DUKAAN
              </span>
              <div className="flex items-center gap-2 text-[11px] text-[var(--ink-muted)]">
                <span className="inline-flex items-center gap-1 text-[var(--success)]">
                  <span className="relative flex h-2 w-2">
                    <span className="shop-beacon absolute inline-flex h-full w-full rounded-full bg-[var(--success)]" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--success)]" />
                  </span>
                  Live Portal
                </span>
                <span>·</span>
                <span>Obsidian &amp; Pine</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <SyncPill status="SYNCED" />
            <button
              type="button"
              onClick={() => setAiOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--kkgs-pine)]/60 bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--kkgs-pine)] shadow-[var(--shadow-sm)] transition hover:bg-[var(--accent-soft)]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[var(--brass-light)]" />
              AI Copilot
            </button>
            <button
              type="button"
              onClick={openDebugPanel}
              className="hidden rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--ink-secondary)] hover:border-[var(--kkgs-pine)] sm:inline-flex"
            >
              Ctrl+Shift+M
            </button>
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-12">
        {/* Hero Split */}
        <section className="grid items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={effectiveMode === "FULL" ? { opacity: 0, y: 20 } : { opacity: 0 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: MOTION_EASE.out }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--line-strong)] bg-[var(--surface)]/90 px-3 py-1 text-xs">
              <PixelSprite name="ledger-spark" size={14} fps={PIXEL_FPS.crisp} />
              <span className="font-medium text-[var(--brass-light)]">
                Neighborhood Commerce OS
              </span>
              <span className="text-[var(--ink-muted)]">·</span>
              <span className="font-mono text-[var(--ink-secondary)]">v1.0</span>
            </div>

            <KineticHeadline
              text="One Unified Ledger."
              accentText="Every Store Surface."
              className="mt-5 font-[family-name:var(--font-pixel)] text-4xl leading-[1.08] font-bold tracking-tight text-[var(--ink)] sm:text-5xl lg:text-6xl"
            />

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              Run offline-first Counter POS, SHA-256 hash-chained Khata,
              mohalla storefront, WhatsApp order inbox, rider dispatch, and
              exact-paisa payroll from a single source of truth.
            </p>

            <div className="mt-6">
              <FloatingPixelOrbit />
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/app">
                <Button variant="primary" size="lg">
                  Open Backoffice (/app)
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/counter">
                <Button variant="pixel" size="lg">
                  Launch Counter POS
                </Button>
              </Link>
              <Link href="/sign-in">
                <Button variant="secondary" size="lg">
                  <Lock className="h-4 w-4" />
                  Auth &amp; OTP
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Animated Live Telemetry Card */}
          <motion.div
            initial={effectiveMode === "FULL" ? { opacity: 0, scale: 0.95, y: 16 } : { opacity: 0 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: MOTION_EASE.out }}
            className="lg:col-span-5"
          >
            <div className="relative overflow-hidden rounded-2xl border border-[var(--line-strong)] bg-[var(--surface)]/95 p-6 shadow-[var(--shadow-lg)] backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[var(--success)]" />
                  <span className="font-mono text-xs font-semibold text-[var(--ink)]">
                    SHOP PULSE · AL-NOOR
                  </span>
                </div>
                <StatusPill label="I1–I7 VERIFIED" tone="pine" />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[var(--line)] bg-[var(--muted-bg)] p-3.5">
                  <p className="text-[11px] text-[var(--ink-muted)]">Today&apos;s Sales</p>
                  <p className="mt-1 text-xl font-bold text-[var(--success)]">
                    <AnimatedMoney paisa={4825000} />
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--line)] bg-[var(--muted-bg)] p-3.5">
                  <p className="text-[11px] text-[var(--ink-muted)]">Khata Receivable</p>
                  <p className="mt-1 text-xl font-bold text-[var(--brass-light)]">
                    <AnimatedMoney paisa={1555000} />
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3.5 py-2.5 text-xs">
                <div className="flex items-center gap-2.5">
                  <PixelSprite name="motorcycle" size={22} fps={PIXEL_FPS.active} />
                  <div>
                    <p className="font-semibold text-[var(--ink)]">Rider Zeeshan · Active</p>
                    <p className="text-[11px] text-[var(--ink-muted)]">
                      POD Code 4821 · Rs 1,450 COD
                    </p>
                  </div>
                </div>
                <Link
                  href="/s/al-noor/track/TRK-1043"
                  className="font-mono text-[11px] font-semibold text-[var(--kkgs-pine)] hover:underline"
                >
                  Track &rarr;
                </Link>
              </div>

              <div className="mt-4 flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
                <Link href="/admin/design-system" className="inline-flex items-center gap-1 hover:text-[var(--ink)]">
                  <Palette className="h-3.5 w-3.5" /> Design System Gallery
                </Link>
                <Link href="/api/health" className="inline-flex items-center gap-1 hover:text-[var(--ink)]">
                  <BarChart3 className="h-3.5 w-3.5" /> /api/health
                </Link>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Kinetic Live Pulse Ticker */}
        <div className="mt-10 -mx-6">
          <KineticTicker
            items={[
              "SHA-256 Hash-Chained Khata",
              "Offline-First Counter POS (dukaan-offline-v1)",
              "Voice-First Shopkeeper Mode (S13)",
              "Mohalla Rider PWA & 4-Digit POD (S16)",
              "Signed Android TWA APK (873 KB)",
              "Gemini AI Copilot (S36)",
              "7 Automated Financial Invariants (I1–I7)",
            ]}
          />
        </div>

        {/* Staggered 9-Surface Command Grid */}
        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--ink)]">
                Application Surfaces
              </h2>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                Every role lands directly on its dedicated, permission-scoped workspace.
              </p>
            </div>
            <span className="font-mono text-xs text-[var(--ink-muted)]">
              9 surfaces · EN / اردو RTL
            </span>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SURFACES.map((surface, idx) => (
              <motion.div
                key={surface.href}
                initial={
                  effectiveMode === "FULL"
                    ? { opacity: 0, y: 16 }
                    : { opacity: 0 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.25,
                  delay: effectiveMode === "FULL" ? Math.min(idx, 7) * 0.04 : 0,
                  ease: MOTION_EASE.out,
                }}
              >
                <MagneticSpotlightCard className="h-full rounded-2xl border border-[var(--line)] bg-[var(--surface)]/90 shadow-[var(--shadow-sm)] backdrop-blur-sm transition-colors hover:border-[var(--kkgs-pine)] hover:shadow-[var(--shadow-md)]">
                  <Link
                    href={surface.href}
                    className="group flex h-full flex-col justify-between p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--muted-bg)]">
                            <PixelSprite
                              name={surface.sprite}
                              size={20}
                              fps={PIXEL_FPS.idle}
                            />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-[var(--ink)] group-hover:text-[var(--kkgs-pine)]">
                              {surface.title}
                            </h3>
                            <p className="text-[11px] text-[var(--ink-muted)]">
                              {surface.subtitle}
                            </p>
                          </div>
                        </div>
                        <span className="rounded border border-[var(--line-strong)] bg-[var(--paper)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--brass-light)]">
                          {surface.tag}
                        </span>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
                        {surface.desc}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3 text-xs font-medium text-[var(--kkgs-pine)]">
                      <span className="font-mono">{surface.href}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </Link>
                </MagneticSpotlightCard>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      <AiCopilotDrawer open={aiOpen} onClose={() => setAiOpen(false)} />
    </div>
  );
}
