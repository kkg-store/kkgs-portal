"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AnimatedMoney,
  AsciiArt,
  BarcodeLaserPreloader,
  Button,
  CashDrawerCoinCascade,
  ChaiRegisterPreloader,
  ConfirmHold,
  CounterBellRefresh,
  EmptyStateDoodle,
  LanguageSwitcher,
  LooseWeightSackFill,
  PaidStamp,
  PaperGrainSkeleton,
  PIXEL_FPS,
  PixelLoader,
  PixelSprite,
  RiderRouteBreadcrumb,
  RubberStampSlam,
  ShopCnicCard,
  ShutterRollupPreloader,
  SkeletonStatRow,
  StatePanel,
  StatusPill,
  SyncPill,
  TarazuPreloader,
  useMotion,
} from "@dukaan/ui";
import { ASCII_ART } from "@dukaan/tokens/ascii";
import { PIXEL_SPRITES, type PixelSpriteName } from "@dukaan/tokens/sprites";

export default function DesignSystemGalleryPage() {
  const { openDebugPanel, effectiveMode } = useMotion();
  const [stampVisible, setStampVisible] = useState(true);
  const [showTarazu, setShowTarazu] = useState(false);
  const [showShutter, setShowShutter] = useState(false);
  const [coinTick, setCoinTick] = useState(0);
  const [grams, setGrams] = useState(1500);

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/app" className="text-xs font-semibold text-[var(--kkgs-pine)]">
            &larr; Backoffice
          </Link>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold">
            Paper, Pine &amp; Pixels — Living Design System Gallery
          </h1>
          <p className="text-xs text-[var(--ink-secondary)]">
            Effective Motion Mode: <span className="font-mono font-bold">{effectiveMode}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <Button size="sm" variant="secondary" onClick={openDebugPanel}>
            Motion Debug (Ctrl+Shift+M)
          </Button>
        </div>
      </div>

      {/* Buttons */}
      <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5">
        <h2 className="text-sm font-bold">Button Variants</h2>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button variant="primary">Primary Pine</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="pixel">Pixel CTA</Button>
          <Button variant="primary" loading>
            Saving...
          </Button>
          <Button variant="primary" success>
            Saved
          </Button>
          <ConfirmHold label="Hold 1.2s to Confirm" onConfirm={() => alert("Confirmed!")} />
        </div>
      </section>

      {/* Motion & Money Primitives */}
      <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5">
        <h2 className="text-sm font-bold">Motion, Status &amp; Stamp Primitives</h2>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <StatusPill label="Pine Status" tone="pine" />
          <StatusPill label="Amber Warning" tone="amber" />
          <StatusPill label="Danger" tone="danger" />
          <SyncPill status="SYNCING" />
          <SyncPill status="SYNCED" />
          <PixelLoader />
          <AnimatedMoney paisa={124500} className="text-lg font-bold text-[var(--kkgs-pine)]" />
          <button
            type="button"
            onClick={() => setStampVisible((v) => !v)}
            className="text-xs underline"
          >
            Toggle Stamp
          </button>
          <PaidStamp visible={stampVisible} />
        </div>
      </section>

      {/* Pixel Sprites */}
      <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5">
        <h2 className="text-sm font-bold">Stepped Pixel Sprites (8-12 fps)</h2>
        <div className="mt-4 grid grid-cols-4 gap-4 sm:grid-cols-6">
          {(Object.keys(PIXEL_SPRITES) as PixelSpriteName[]).map((name) => (
            <div
              key={name}
              className="flex flex-col items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3"
            >
              <PixelSprite name={name} size={28} fps={PIXEL_FPS.active} />
              <span className="font-mono text-[10px] text-[var(--ink-muted)]">{name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Rectangular ASCII Art & Skeletons */}
      <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5">
        <h2 className="text-sm font-bold">Rectangular ASCII Art &amp; Shimmer Skeletons</h2>
        <div className="mt-4 flex flex-wrap gap-4">
          <AsciiArt lines={ASCII_ART["ledger-mark"]} label="Ledger Mark" />
          <AsciiArt lines={ASCII_ART.offline} label="Offline" />
        </div>
        <div className="mt-4">
          <SkeletonStatRow />
        </div>
      </section>

      {/* 5-State Panels */}
      <section className="grid gap-4 sm:grid-cols-3">
        <StatePanel kind="empty" title="No items found" description="Try another search query." />
        <StatePanel kind="offline" title="Saved on this device" description="Will sync when online." />
        <StatePanel kind="denied" title="Permission required" description="Ask your shop owner." />
      </section>

      {/* Preloaders & Dukaan Micro-Interactions */}
      <section className="space-y-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold">Preloaders &amp; Dukaan Micro-Interactions</h2>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => setShowTarazu(true)}>
              Preview Tarazu Preloader
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setShowShutter(true)}>
              Preview Shutter Preloader
            </Button>
            <CounterBellRefresh onRefresh={() => setCoinTick((c) => c + 1)} label="Ring Bell" />
          </div>
        </div>
        {showTarazu ? <TarazuPreloader onComplete={() => setShowTarazu(false)} /> : null}
        {showShutter ? <ShutterRollupPreloader onComplete={() => setShowShutter(false)} /> : null}

        <div className="flex flex-wrap items-center gap-4">
          <ChaiRegisterPreloader />
          <BarcodeLaserPreloader />
          <RubberStampSlam show={stampVisible} label="WASOOL" sublabel="VERIFIED" />
          <CashDrawerCoinCascade triggerKey={coinTick} amountLabel="Rs 1,250" />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <LooseWeightSackFill grams={grams} />
          <div className="flex gap-1.5">
            {[250, 500, 1000, 2500, 5000].map((g) => (
              <Button key={g} size="sm" variant="secondary" onClick={() => setGrams(g)}>
                {g >= 1000 ? `${g / 1000}kg` : `${g}g`}
              </Button>
            ))}
          </div>
        </div>

        <RiderRouteBreadcrumb activeStageIndex={2} />
        <PaperGrainSkeleton rows={2} />

        <div className="grid gap-4 sm:grid-cols-3">
          <EmptyStateDoodle kind="empty-thaila" title="Empty Thaila" subtitle="Add rashan items to begin." />
          <EmptyStateDoodle kind="hisaab-saaf" title="Sab Hisaab Saaf!" subtitle="Zero overdue khata balances." />
          <EmptyStateDoodle kind="offline-sync" title="Offline Sync Ready" subtitle="Sales queued safely on device." />
        </div>
      </section>

      {/* Role-Based CNIC Identity Cards */}
      <section className="space-y-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5">
        <h2 className="text-sm font-bold">Role-Based CNIC Identity Cards</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <ShopCnicCard role="OWNER" holderName="Haji Kamran" subtitle="Shop Owner" />
          <ShopCnicCard role="ADMIN" holderName="Platform Ops" subtitle="System Admin" />
          <ShopCnicCard role="MANAGER" holderName="Kamran Ali" subtitle="Store Manager" />
          <ShopCnicCard role="STAFF" holderName="Zeeshan Khan" subtitle="Counter / Rider" />
          <ShopCnicCard role="CUSTOMER" holderName="Tariq Mahmood" subtitle="Khata Member" />
        </div>
      </section>
    </main>
  );
}
