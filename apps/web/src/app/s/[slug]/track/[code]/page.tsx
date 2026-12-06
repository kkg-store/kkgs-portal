"use client";

import { use } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { PIXEL_FPS, PixelSprite, RiderRouteBreadcrumb, StatusPill } from "@dukaan/ui";

const STAGES = ["NEW", "CONFIRMED", "PACKING", "OUT FOR DELIVERY", "DELIVERED"];

export default function OrderTrackingPage({
  params,
}: {
  params: Promise<{ slug: string; code: string }>;
}) {
  const { slug, code } = use(params);
  const activeIdx = 3; // OUT FOR DELIVERY

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <Link href={`/s/${slug}`} className="text-xs font-semibold text-[var(--kkgs-pine)]">
        &larr; Back to Storefront
      </Link>
      <div className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)]">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono text-xs text-[var(--ink-muted)]">Tracking Code</p>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
              {code}
            </h1>
          </div>
          <StatusPill label="OUT FOR DELIVERY" tone="pine" />
        </div>

        {/* Motorcycle Stepper */}
        <div className="my-8">
          <div className="relative h-2 rounded-full bg-[var(--muted-bg)]">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 0.75 }}
              transition={{ duration: 0.45 }}
              style={{ transformOrigin: "left" }}
              className="h-full rounded-full bg-[var(--kkgs-pine)]"
            />
            <div className="absolute -top-6 left-[72%]">
              <PixelSprite name="motorcycle" size={28} fps={PIXEL_FPS.active} />
            </div>
          </div>
          <div className="mt-4 grid grid-cols-5 text-center text-[10px] font-semibold">
            {STAGES.map((s, idx) => (
              <span
                key={s}
                className={
                  idx <= activeIdx ? "text-[var(--kkgs-pine)]" : "text-[var(--ink-muted)]"
                }
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="my-6">
          <RiderRouteBreadcrumb activeStageIndex={activeIdx} />
        </div>

        <p className="rounded-lg bg-[var(--paper)] p-3 text-xs text-[var(--ink-secondary)]">
          Rider Zeeshan is on the way. Share your 4-digit POD code{" "}
          <strong className="font-mono text-[var(--kkgs-pine)]">4821</strong> upon delivery.
        </p>
      </div>
    </main>
  );
}
