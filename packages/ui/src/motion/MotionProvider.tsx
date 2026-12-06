"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { MotionConfig } from "motion/react";
import { MOTION_EASE } from "./tokens";

export type MotionMode = "FULL" | "REDUCED" | "OFF";

export interface MotionRuntimeState {
  osPrefersReduced: boolean;
  userPreference: MotionMode | "SYSTEM";
  isLowEndDevice: boolean;
  userOverrideFullEffects: boolean;
  showDecorativeArt: boolean;
  effectiveMode: MotionMode;
  shadersEnabled: boolean;
  isRtl: boolean;
  dirSign: 1 | -1;
  setUserPreference: (pref: MotionMode | "SYSTEM") => void;
  setUserOverrideFullEffects: (val: boolean) => void;
  setShowDecorativeArt: (val: boolean) => void;
  openDebugPanel: () => void;
}

const MotionContext = createContext<MotionRuntimeState | null>(null);

export function resolveTransition(
  mode: MotionMode,
  fullTransition: Record<string, unknown>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): any {
  if (mode === "OFF") return { duration: 0 };
  if (mode === "REDUCED") return { duration: 0.15, ease: MOTION_EASE.out };
  return fullTransition;
}

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [osPrefersReduced, setOsPrefersReduced] = useState(false);
  const [userPreference, setUserPreference] = useState<MotionMode | "SYSTEM">("SYSTEM");
  const [isLowEndDevice, setIsLowEndDevice] = useState(false);
  const [userOverrideFullEffects, setUserOverrideFullEffects] = useState(false);
  const [showDecorativeArt, setShowDecorativeArt] = useState(true);
  const [isRtl, setIsRtl] = useState(false);
  const [debugOpen, setDebugOpen] = useState(false);
  const [noticeDismissed, setNoticeDismissed] = useState(false);
  const [fps, setFps] = useState(60);
  const frameCountRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setOsPrefersReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setOsPrefersReduced(e.matches);
    mq.addEventListener("change", onChange);

    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    const lowEnd =
      Boolean(nav.connection?.saveData) ||
      (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) ||
      (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 2);
    setIsLowEndDevice(lowEnd);

    const checkDir = () => setIsRtl(document.documentElement.dir === "rtl");
    checkDir();
    const obs = new MutationObserver(checkDir);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["dir"],
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "m") {
        e.preventDefault();
        setDebugOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      mq.removeEventListener("change", onChange);
      obs.disconnect();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!debugOpen) return;
    let rafId = 0;
    let lastTime = performance.now();
    const tick = (now: number) => {
      frameCountRef.current += 1;
      if (now - lastTime >= 1000) {
        setFps(frameCountRef.current);
        frameCountRef.current = 0;
        lastTime = now;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [debugOpen]);

  const effectiveMode: MotionMode = useMemo(() => {
    if (userPreference === "OFF") return "OFF";
    if (userPreference === "FULL") return "FULL";
    if (userPreference === "REDUCED") return "REDUCED";
    if (userOverrideFullEffects) return "FULL";
    if (osPrefersReduced) return "REDUCED";
    if (isLowEndDevice) return "REDUCED";
    return "FULL";
  }, [userPreference, osPrefersReduced, isLowEndDevice, userOverrideFullEffects]);

  const shadersEnabled =
    effectiveMode === "FULL" && (!isLowEndDevice || userOverrideFullEffects);

  const showDowngradeNotice =
    !noticeDismissed &&
    userPreference === "SYSTEM" &&
    !userOverrideFullEffects &&
    (osPrefersReduced || isLowEndDevice);

  const value: MotionRuntimeState = {
    osPrefersReduced,
    userPreference,
    isLowEndDevice,
    userOverrideFullEffects,
    showDecorativeArt,
    effectiveMode,
    shadersEnabled,
    isRtl,
    dirSign: isRtl ? -1 : 1,
    setUserPreference,
    setUserOverrideFullEffects,
    setShowDecorativeArt,
    openDebugPanel: () => setDebugOpen(true),
  };

  return (
    <MotionConfig reducedMotion={effectiveMode === "FULL" ? "never" : "always"}>
      <MotionContext.Provider value={value}>
        {showDowngradeNotice ? (
          <div
            role="status"
            className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--warning-bg)] px-4 py-1.5 text-xs text-[var(--ink)]"
          >
            <span>
              {osPrefersReduced
                ? "Reduced motion active (OS setting)."
                : "Light animation profile active for low-end / Save-Data device."}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setUserOverrideFullEffects(true)}
                className="rounded border border-[var(--kkgs-pine)] bg-[var(--surface)] px-2 py-0.5 font-medium text-[var(--kkgs-pine)] hover:bg-[var(--accent-soft)]"
              >
                {osPrefersReduced ? "Use full animations" : "Use full effects"}
              </button>
              <button
                type="button"
                onClick={() => setNoticeDismissed(true)}
                className="px-1.5 py-0.5 text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                Dismiss
              </button>
            </div>
          </div>
        ) : null}

        {children}

        {debugOpen ? (
          <aside
            aria-label="Motion Debug Panel"
            style={{ zIndex: 65 }}
            className="no-print fixed bottom-4 end-4 w-80 rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] p-4 text-xs shadow-[var(--shadow-lg)]"
          >
            <div className="flex items-center justify-between font-semibold text-[var(--ink)]">
              <span>Motion Debug (Ctrl+Shift+M)</span>
              <button
                type="button"
                onClick={() => setDebugOpen(false)}
                className="rounded px-2 py-0.5 text-[var(--ink-muted)] hover:bg-[var(--muted-bg)]"
              >
                Close
              </button>
            </div>
            <dl className="mt-3 space-y-1.5 text-[var(--ink-secondary)]">
              <div className="flex justify-between">
                <dt>Effective Mode:</dt>
                <dd className="font-mono font-semibold text-[var(--kkgs-pine)]">
                  {effectiveMode}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>OS Reduced Motion:</dt>
                <dd className="font-mono">{osPrefersReduced ? "reduce" : "no-preference"}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Device Profile:</dt>
                <dd className="font-mono">{isLowEndDevice ? "LOW_END" : "STANDARD"}</dd>
              </div>
              <div className="flex justify-between">
                <dt>WebGL Shader:</dt>
                <dd className="font-mono">
                  {shadersEnabled ? "ACTIVE (30fps)" : "FALLBACK_CSS"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>Direction:</dt>
                <dd className="font-mono">{isRtl ? "RTL (-1)" : "LTR (1)"}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Live FPS:</dt>
                <dd className="font-mono font-semibold">{fps} fps</dd>
              </div>
            </dl>
            <div className="mt-3 flex gap-1">
              {(["SYSTEM", "FULL", "REDUCED", "OFF"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setUserPreference(m)}
                  className={`flex-1 rounded border px-1.5 py-1 text-[10px] font-medium transition-colors ${
                    userPreference === m
                      ? "border-[var(--kkgs-pine)] bg-[var(--success-bg)] text-[var(--kkgs-pine)]"
                      : "border-[var(--line)] bg-[var(--paper)] text-[var(--ink-secondary)]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <label className="mt-2.5 flex items-center justify-between text-[11px] text-[var(--ink-secondary)]">
              <span>Decorative Pixel Art</span>
              <input
                type="checkbox"
                checked={showDecorativeArt}
                onChange={(e) => setShowDecorativeArt(e.target.checked)}
              />
            </label>
          </aside>
        ) : null}
      </MotionContext.Provider>
    </MotionConfig>
  );
}

export function useMotion(): MotionRuntimeState {
  const ctx = useContext(MotionContext);
  if (!ctx) {
    throw new Error("useMotion must be used inside MotionProvider");
  }
  return ctx;
}
