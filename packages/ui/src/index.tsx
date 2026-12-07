import React from "react";

export { AppShell, type NavItem } from "./components/AppShell";
export {
  Button,
  type ButtonProps,
  type ButtonVariant,
} from "./components/Button";
export {
  OrderPackingTruckSequence,
} from "./components/OrderPackingTruckSequence";
export {
  PakistaniShopkeeperDoodle,
  type DoodleStatus,
} from "./components/PakistaniShopkeeperDoodle";
export {
  ShopCnicCard,
  type CnicRole,
} from "./components/ShopCnicCard";
export { KkgsAnimatedLogo } from "./components/KkgsAnimatedLogo";
export { LiveEventTopBanner } from "./components/LiveEventTopBanner";
export { ManualPaymentVerifySequence } from "./components/ManualPaymentVerifySequence";
export {
  BarcodeLaserPreloader,
  CartPopFeedback,
  CashDrawerCoinCascade,
  ChaiCupDoodle,
  ChaiInkBloomBadge,
  ChaiRegisterPreloader,
  ChangeDueCoinFan,
  CopyAccountPill,
  CounterBellRefresh,
  CouponTicketPeel,
  EmptyStateDoodle,
  LivingShelfProductCard,
  LooseWeightSackFill,
  LowStockShelfPulse,
  MagneticTarazuCartBeam,
  OrderCelebrationBurst,
  PaperGrainSkeleton,
  ParchiNibBadge,
  ParchiSlipHighlight,
  PinShakeDots,
  RashanThailaMeter,
  RiderRouteBreadcrumb,
  RubberStampSlam,
  RupeeCoin3DFlip,
  ShutterRollupPreloader,
  SwipeConfirmSlider,
  TarazuPreloader,
  ThermalReceiptFeed,
  TimeOfDayGreeting,
  type EmptyDoodleKind,
  type RubberStampTone,
} from "./components/DukaanAnimations";
export { LanguageSwitcher } from "./LanguageSwitcher";
export { SampleDataBanner } from "./SampleDataBanner";
export {
  AnimatedMoney,
  AppPreloader,
  AsciiArt,
  ConfirmHold,
  FloatingPixelOrbit,
  KineticHeadline,
  KineticTicker,
  MagneticSpotlightCard,
  PageTransition,
  PaidStamp,
  PixelLoader,
  PixelSprite,
  Skeleton,
  SkeletonStatRow,
  SkeletonTable,
  SyncPill,
  type SyncStatus,
} from "./motion/MotionPrimitives";
export {
  MotionProvider,
  resolveTransition,
  useMotion,
  type MotionMode,
  type MotionRuntimeState,
} from "./motion/MotionProvider";
export { PaperPineShaderBackground } from "./motion/shaders/PaperPineShaderBackground";
export {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_SPRING,
  MOTION_STAGGER,
  PIXEL_FPS,
} from "./motion/tokens";

export type StatusPillTone =
  | "pine"
  | "amber"
  | "danger"
  | "neutral"
  | "success"
  | "primary";

export function StatusPill({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: StatusPillTone;
}) {
  const toneClass =
    tone === "pine" || tone === "success"
      ? "border-[var(--success)]/30 bg-[var(--success-bg)] text-[var(--success)]"
      : tone === "amber"
      ? "border-[var(--warning)]/30 bg-[var(--warning-bg)] text-[var(--warning)]"
      : tone === "danger"
      ? "border-[var(--danger)]/30 bg-[var(--danger-bg)] text-[var(--danger)]"
      : tone === "primary"
      ? "border-[var(--primary)]/30 bg-[var(--primary)]/10 text-[var(--primary)]"
      : "border-[var(--line-strong)] bg-[var(--muted-bg)] text-[var(--ink-secondary)]";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${toneClass}`}
    >
      {label}
    </span>
  );
}

export type StatePanelKind =
  | "loading"
  | "error"
  | "empty"
  | "info"
  | "offline"
  | "denied";

export function StatePanel({
  kind = "info",
  title,
  description,
  action,
}: {
  kind?: StatePanelKind;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  const borderClass =
    kind === "error"
      ? "border-[var(--danger)]/40 bg-[var(--danger-bg)]/50"
      : "border-[var(--line-strong)] bg-[var(--surface)]";

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border p-6 text-center shadow-[var(--shadow-sm)] ${borderClass}`}
    >
      <p className="font-[family-name:var(--font-display)] text-base font-bold text-[var(--ink)]">
        {title}
      </p>
      {description ? (
        <p className="mt-1.5 text-xs text-[var(--ink-secondary)]">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
