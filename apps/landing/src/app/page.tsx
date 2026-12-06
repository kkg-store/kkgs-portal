"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  Lock,
  ShieldCheck,
  Sparkles,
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
  PaidStamp,
  PaperPineShaderBackground,
  PIXEL_FPS,
  PixelSprite,
  StatusPill,
  useMotion,
} from "@dukaan/ui";

const APK_SHA256 =
  "ad4170553b6da39c1d11dab2eb62063649e64f4df56805984aecc23ab93e3f91";

const FAQS = [
  {
    q: "Does KKGS Dukaan work when internet or electricity goes out?",
    a: "Yes. Counter POS stores your catalog, held carts, and pending bills in IndexedDB (dukaan-offline-v1) and syncs deterministically in FIFO order once connectivity returns.",
  },
  {
    q: "How does the SHA-256 Khata prevent silent edits?",
    a: "Every Udhaar and Paise Mile entry hashes the previous entry's SHA-256 digest. Mistakes are corrected via linked reversal entries — never silent deletions.",
  },
  {
    q: "Is there really no credit card required?",
    a: "Yes. The entire stack runs on zero-card free tiers (Neon Postgres, Clerk, Resend, Google AI Studio, and self-hosted Bubblewrap TWA Android APK).",
  },
];

export default function LandingPage() {
  const { effectiveMode, openDebugPanel } = useMotion();
  const [copied, setCopied] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroPaid, setHeroPaid] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 26 });

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function copySha() {
    navigator.clipboard?.writeText(APK_SHA256);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[var(--paper)] text-[var(--ink)]">
      <PaperPineShaderBackground variant="landing" />

      {/* Scroll Progress Hairline */}
      <motion.div
        style={{ scaleX, transformOrigin: "left" }}
        className="fixed inset-x-0 top-0 z-50 h-[3px] bg-gradient-to-r from-[var(--kkgs-pine)] via-[var(--brass-light)] to-[var(--success)]"
      />

      {/* Top Glass Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--paper)]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-2.5">
            <PixelSprite name="shop-front" size={24} fps={PIXEL_FPS.idle} />
            <span className="font-[family-name:var(--font-pixel)] text-lg font-bold text-[var(--ink)]">
              KKGS Dukaan
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={openDebugPanel}
              className="hidden rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--ink-secondary)] hover:border-[var(--kkgs-pine)] sm:inline-flex"
            >
              Ctrl+Shift+M
            </button>
            <LanguageSwitcher />
            <a href="http://localhost:3000/sign-in">
              <Button variant="secondary" size="sm">
                Sign In
              </Button>
            </a>
            <a href="http://localhost:3000">
              <Button variant="pixel" size="sm">
                Open Portal
              </Button>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6">
        {/* 1. Kinetic Hero + Interactive Preview Card */}
        <section className="grid items-center gap-10 py-14 md:py-22 lg:grid-cols-12">
          <motion.div
            initial={effectiveMode === "FULL" ? { opacity: 0, y: 24 } : { opacity: 0 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: MOTION_EASE.out }}
            className="lg:col-span-7"
          >
            <StatusPill label="Obsidian, Pine & Pixels · Zero-Card Free Tier" tone="pine" />
            <KineticHeadline
              text="One Unified System for Your"
              accentText="Neighborhood Store"
              className="mt-5 font-[family-name:var(--font-pixel)] text-4xl leading-[1.08] font-bold tracking-tight text-[var(--ink)] md:text-6xl"
            />
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--ink-secondary)] md:text-lg">
              Run offline-first Counter POS, tamper-evident SHA-256 Khata,
              mobile storefront, WhatsApp order inbox, mohalla rider delivery,
              and staff payroll from a single source of truth.
            </p>
            <div className="mt-6">
              <FloatingPixelOrbit />
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a href="http://localhost:3000">
                <Button variant="pixel" size="lg">
                  Launch Web Portal
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </a>
              <a href="http://localhost:3000/counter">
                <Button variant="secondary" size="lg">
                  Try Counter POS
                </Button>
              </a>
              <a href="#apk-download">
                <Button variant="ghost" size="lg">
                  <Download className="h-4 w-4" />
                  Android APK
                </Button>
              </a>
            </div>
          </motion.div>

          {/* Interactive Hero Preview Card */}
          <motion.div
            initial={effectiveMode === "FULL" ? { opacity: 0, scale: 0.94, y: 20 } : { opacity: 0 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: MOTION_EASE.out }}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl border border-[var(--line-strong)] bg-[var(--surface)]/95 p-6 shadow-[var(--shadow-lg)] backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
                <div className="flex items-center gap-2">
                  <PixelSprite name="ledger" size={20} fps={PIXEL_FPS.crisp} />
                  <span className="font-mono text-xs font-bold text-[var(--brass-light)]">
                    LIVE KHATA &amp; POS SIMULATOR
                  </span>
                </div>
                <PaidStamp visible={heroPaid} />
              </div>

              <div className="mt-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--muted-bg)] p-3">
                  <span>Tariq Mahmood · Balance</span>
                  <AnimatedMoney
                    paisa={heroPaid ? 0 : 450000}
                    className="text-lg font-bold text-[var(--kkgs-pine)]"
                  />
                </div>
                <div className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3 py-2 font-mono text-[11px] text-[var(--ink-muted)]">
                  <span>SHA-256 Chain</span>
                  <span className="text-[var(--success)]">7a9f2c...e0d ✓</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                <Button
                  size="sm"
                  variant={heroPaid ? "secondary" : "primary"}
                  onClick={() => setHeroPaid((p) => !p)}
                  className="w-full"
                >
                  {heroPaid ? "Reset Demo Balance" : "Simulate Rs 4,500 Payment"}
                </Button>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Kinetic Feature Ticker */}
        <div className="-mx-6 mb-8">
          <KineticTicker
            items={[
              "Counter POS (Offline-First)",
              "SHA-256 Hash-Chained Khata",
              "Voice-First Shopkeeper Mode (S13)",
              "Mohalla Rider PWA (S16)",
              "Hisaab Ka Aaina Customer Mirror (S14)",
              "Signed Android TWA APK (873 KB)",
              "Zero-Card Free-Tier Stack",
            ]}
          />
        </div>

        {/* 2. 3 Ways of Selling */}
        <section className="py-12">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--ink)]">
            Three Ways of Selling. One Stock &amp; Cash Ledger.
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {[
              {
                sprite: "coin" as const,
                title: "Counter POS (Offline-First)",
                desc: "Barcode wedge & camera scan, loose-weight Rs-amount math, split cash + udhaar, and 58mm/80mm/A5 thermal receipts.",
              },
              {
                sprite: "shop-front" as const,
                title: "Mohalla Storefront (/s/[slug])",
                desc: "Mobile-first public catalog with Rashan lists, Quiet Shop mode, Today's Rates board, and 1-page COD or Khata checkout.",
              },
              {
                sprite: "envelope" as const,
                title: "WhatsApp Order Inbox",
                desc: "Paste Urdu, Roman Urdu, or English customer messages and parse quantities & items into confirmed pick lists in seconds.",
              },
            ].map((card, i) => (
              <motion.div
                key={card.title}
                initial={effectiveMode === "FULL" ? { opacity: 0, y: 20 } : { opacity: 0 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: i * 0.08, ease: MOTION_EASE.out }}
              >
                <MagneticSpotlightCard className="h-full rounded-xl border border-[var(--line)] bg-[var(--surface)]/95 p-6 shadow-[var(--shadow-sm)] transition-colors hover:border-[var(--kkgs-pine)]">
                  <PixelSprite name={card.sprite} size={28} fps={PIXEL_FPS.idle} />
                  <h3 className="mt-4 text-lg font-semibold text-[var(--ink)]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {card.desc}
                  </p>
                </MagneticSpotlightCard>
              </motion.div>
            ))}
          </div>
        </section>

        {/* 3. Khata Story */}
        <motion.section
          initial={effectiveMode === "FULL" ? { opacity: 0, y: 24 } : { opacity: 0 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: MOTION_EASE.out }}
          className="my-10 rounded-2xl border border-[var(--line-strong)] bg-[var(--surface)]/95 p-8 shadow-[var(--shadow-md)]"
        >
          <div className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <StatusPill label="SHA-256 Hash-Chained Ledger" tone="pine" />
              <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold">
                Khata Built on Trust — Not Erasable Pencils
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                Every Udhaar and payment entry is append-only and chained with
                SHA-256. Mistakes are corrected with linked reversals — never
                silent edits. Customers see a live verified mirror in{" "}
                <strong className="text-[var(--ink)]">Hisaab Ka Aaina (/me)</strong>.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[var(--line)] bg-[var(--muted-bg)] p-5 text-xs">
              <div>
                <p className="text-[var(--ink-muted)]">Ageing Chase List</p>
                <p className="mt-1 font-semibold text-[var(--ink)]">Top 25 Prioritized</p>
              </div>
              <div>
                <p className="text-[var(--ink-muted)]">Polite Reminders</p>
                <p className="mt-1 font-semibold text-[var(--ink)]">Quiet-Hour &amp; Jumma Safe</p>
              </div>
              <div>
                <p className="text-[var(--ink-muted)]">Khata Time Machine</p>
                <p className="mt-1 font-semibold text-[var(--ink)]">Point-in-Time Verify</p>
              </div>
              <div>
                <p className="text-[var(--ink-muted)]">Zero-Balance Stamp</p>
                <p className="mt-1 font-semibold text-[var(--success)]">PAID Receipt Seal</p>
              </div>
            </div>
          </div>
        </motion.section>

        {/* 4. Real Features */}
        <section className="py-12">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">
            Complete Store Operations — Ready Out of the Box
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["FEFO Batches & Repacking", "Track expiry dates, repack 50kg boris into 1kg packs, and catch dead stock early."],
              ["Packer & Rider PWA", "Shelf-ordered pick lists, 4-digit Proof-of-Delivery codes, and dual-signed COD cash handover."],
              ["Staff & Integer Payroll", "PIN lock, geofenced check-in, weekly rosters, and exact-paisa payslips."],
              ["Demand Sparks Forecast", "Explainable 28-day weighted moving average warnings before staples run out."],
              ["Gemini AI Copilot", "Draft Khata entries, expenses, and Urdu customer help with mandatory human Confirm cards."],
              ["Reconciliation & Audit", "7 automated mathematical invariants (I1–I7) checked nightly to the exact paisa."],
            ].map(([title, desc], idx) => (
              <motion.div
                key={title}
                initial={effectiveMode === "FULL" ? { opacity: 0, y: 16 } : { opacity: 0 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className="rounded-xl border border-[var(--line)] bg-[var(--surface)]/90 p-5 hover:border-[var(--kkgs-pine)]"
              >
                <h3 className="font-semibold text-[var(--ink)]">{title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {desc}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* 5. 4-Step Flow */}
        <section className="py-12">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">
            From Paper Register to Live Store in 4 Steps
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-4">
            {[
              ["01", "Setup Shop", "Add EN/UR shop name, hours, Raast/bank details, and staff PINs."],
              ["02", "Import Catalog", "Load items via CSV or Quick Add with local units (kg, pao, bori)."],
              ["03", "Sell & Dispatch", "Bill at Counter POS, pack online orders, and dispatch mohalla riders."],
              ["04", "Close Day-End", "Count PKR denominations, verify drawer cash, and lock daily snapshot."],
            ].map(([num, title, desc], idx) => (
              <motion.div
                key={num}
                initial={effectiveMode === "FULL" ? { opacity: 0, y: 16 } : { opacity: 0 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.3, delay: idx * 0.07 }}
                className="rounded-xl border border-[var(--line)] bg-[var(--surface)]/95 p-5"
              >
                <span className="font-[family-name:var(--font-pixel)] text-xl font-bold text-[var(--brass-light)]">
                  {num}
                </span>
                <h3 className="mt-2 font-semibold">{title}</h3>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">{desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* 6 & 7. Privacy Promise + Free for One Shop */}
        <section className="grid gap-6 py-10 md:grid-cols-2">
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)]/95 p-6">
            <div className="flex items-center gap-2 text-[var(--kkgs-pine)]">
              <Lock className="h-5 w-5" />
              <h2 className="text-lg font-bold">Strict Privacy &amp; Zero Snooping</h2>
            </div>
            <p className="mt-2 text-sm text-[var(--ink-secondary)]">
              Zero ad trackers, zero third-party analytics pixels, and zero
              unconsented support access. Platform admins cannot view your shop
              data unless you explicitly approve a time-limited Support Access pass.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)]/95 p-6">
            <div className="flex items-center gap-2 text-[var(--brass-light)]">
              <Sparkles className="h-5 w-5" />
              <h2 className="text-lg font-bold">Free-Only, Zero-Card Architecture</h2>
            </div>
            <p className="mt-2 text-sm text-[var(--ink-secondary)]">
              Designed from day one to run cleanly on card-free tiers (Neon
              Postgres, Clerk, Resend, Google AI Studio, and Bubblewrap Android
              TWA) with no hidden paywalls for single-shop owners.
            </p>
          </div>
        </section>

        {/* 8. Android TWA APK Download */}
        <motion.section
          id="apk-download"
          initial={effectiveMode === "FULL" ? { opacity: 0, y: 20 } : { opacity: 0 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="my-10 rounded-2xl border-2 border-[var(--kkgs-pine)] bg-[var(--surface)] p-8 shadow-[4px_4px_0_0_var(--kkgs-pine)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[var(--success)]" />
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--success)]">
                  Signed Android TWA Release · v1.0.0 · 873 KB
                </span>
              </div>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold">
                Install Dukaan on Android (2 GB RAM Friendly)
              </h2>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                Verify the SHA-256 checksum after downloading. Runs fullscreen
                without Chrome URL bars.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <code className="rounded bg-[var(--muted-bg)] px-2.5 py-1 font-mono text-[11px] text-[var(--ink)]">
                  SHA-256: {APK_SHA256.slice(0, 24)}...
                </code>
                <button
                  type="button"
                  onClick={copySha}
                  className="inline-flex items-center gap-1 rounded border border-[var(--line-strong)] bg-[var(--paper)] px-2.5 py-1 text-xs font-medium hover:bg-[var(--accent-soft)]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[var(--success)]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy SHA-256</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            <a href="/downloads/dukaan-twa-release.apk" download>
              <Button variant="pixel" size="lg">
                <Download className="h-4 w-4" />
                Download APK
              </Button>
            </a>
          </div>
        </motion.section>

        {/* Interactive FAQ Accordion */}
        <section className="py-10">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">
            Frequently Asked Questions
          </h2>
          <div className="mt-5 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]/95"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between px-5 py-4 text-start text-sm font-semibold"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        isOpen ? "rotate-180 text-[var(--kkgs-pine)]" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden border-t border-[var(--line)] px-5 py-3 text-xs leading-relaxed text-[var(--ink-secondary)]"
                      >
                        {item.a}
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>

        {/* 9. Animated Archival Footer */}
        <footer className="mt-12 pb-16">
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={
              effectiveMode === "OFF"
                ? { duration: 0 }
                : { duration: 0.45, ease: MOTION_EASE.out }
            }
            style={{ transformOrigin: "left" }}
            className="h-px w-full bg-[var(--line-strong)]"
          />
          <div className="mt-8 grid gap-8 sm:grid-cols-4">
            <div>
              <h3 className="font-bold text-[var(--kkgs-pine)]">KKGS Dukaan</h3>
              <p className="mt-2 text-xs text-[var(--ink-muted)]">
                Obsidian, Pine &amp; Pixels — built for neighborhood grocery &amp;
                general stores.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase text-[var(--ink-muted)]">
                Surfaces
              </h4>
              <ul className="mt-2 space-y-1.5 text-xs">
                <li><a href="http://localhost:3000/app" className="hover:underline">Backoffice (/app)</a></li>
                <li><a href="http://localhost:3000/counter" className="hover:underline">Counter POS (/counter)</a></li>
                <li><a href="http://localhost:3000/s/al-noor" className="hover:underline">Public Storefront (/s/al-noor)</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase text-[var(--ink-muted)]">
                Operations
              </h4>
              <ul className="mt-2 space-y-1.5 text-xs">
                <li><a href="http://localhost:3000/pack" className="hover:underline">Packer Queue (/pack)</a></li>
                <li><a href="http://localhost:3000/rider" className="hover:underline">Rider PWA (/rider)</a></li>
                <li><a href="http://localhost:3000/me" className="hover:underline">Customer Portal (/me)</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase text-[var(--ink-muted)]">
                Governance
              </h4>
              <ul className="mt-2 space-y-1.5 text-xs">
                <li><a href="http://localhost:3000/admin" className="hover:underline">Super Admin (/admin)</a></li>
                <li><a href="http://localhost:3000/admin/design-system" className="hover:underline">Design System Gallery</a></li>
              </ul>
            </div>
          </div>
        </footer>
      </main>

      {showTop ? (
        <button
          type="button"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-6 end-6 z-40 rounded-full border border-[var(--kkgs-pine)] bg-[var(--surface)] p-2.5 text-[var(--kkgs-pine)] shadow-[var(--shadow-md)] hover:-translate-y-0.5"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  );
}
