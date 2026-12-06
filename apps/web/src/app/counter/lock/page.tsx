"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Delete, Lock, Unlock } from "lucide-react";
import {
  PaperPineShaderBackground,
  useMotion,
} from "@dukaan/ui";

const DEMO_VALID_PINS = new Set(["1234", "0000", "2580"]);

export default function CounterPinLockPage() {
  const router = useRouter();
  const { effectiveMode } = useMotion();
  const [pin, setPin] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [lockSeconds, setLockSeconds] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const t = window.setInterval(
      () => setLockSeconds((s) => Math.max(0, s - 1)),
      1000
    );
    return () => window.clearInterval(t);
  }, [lockSeconds]);

  function pressDigit(d: string) {
    if (lockSeconds > 0 || unlocked || pin.length >= 4) return;
    const next = pin + d;
    setPin(next);
    setErrorMsg(null);
    if (next.length === 4) {
      if (DEMO_VALID_PINS.has(next)) {
        setUnlocked(true);
        window.setTimeout(() => router.push("/counter"), 300);
      } else {
        const nextAttempts = attempts + 1;
        setAttempts(nextAttempts);
        setShakeKey((k) => k + 1);
        setPin("");
        if (nextAttempts >= 5) {
          setLockSeconds(300);
          setErrorMsg("Too many bad PINs. Counter locked for 5 minutes.");
        } else {
          setErrorMsg(`Incorrect PIN (${5 - nextAttempts} tries left). Try 1234.`);
        }
      }
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-8">
      <PaperPineShaderBackground variant="auth" />
      <div className="w-full max-w-[380px] rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6 text-center shadow-[var(--shadow-md)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--kkgs-pine)]">
          {unlocked ? <Unlock className="h-6 w-6" /> : <Lock className="h-6 w-6" />}
        </div>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-xl font-bold">
          Counter PIN Lock
        </h1>
        <p className="mt-1 text-xs text-[var(--ink-muted)]">
          Device C1 · Enter 4-digit staff PIN (demo: <span className="font-mono">1234</span>)
        </p>

        {/* PIN Dots */}
        <motion.div
          key={shakeKey}
          animate={
            errorMsg && effectiveMode === "FULL"
              ? { x: [0, -8, 7, -5, 3, 0] }
              : undefined
          }
          transition={{ duration: 0.32 }}
          className="my-6 flex justify-center gap-4"
        >
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`h-4 w-4 rounded-full border transition-transform ${
                i < pin.length
                  ? "scale-110 border-[var(--kkgs-pine)] bg-[var(--kkgs-pine)]"
                  : errorMsg
                  ? "border-[var(--danger)] bg-[var(--danger-bg)]"
                  : "border-[var(--line-strong)] bg-[var(--paper)]"
              }`}
            />
          ))}
        </motion.div>

        {errorMsg ? (
          <p className="mb-4 text-xs font-medium text-[var(--danger)]">
            {errorMsg}
            {lockSeconds > 0
              ? ` (${Math.floor(lockSeconds / 60)}:${String(lockSeconds % 60).padStart(2, "0")})`
              : ""}
          </p>
        ) : null}

        {/* 56px Numeric Keypad */}
        <div
          className={`grid grid-cols-3 gap-3 ${
            lockSeconds > 0 ? "pointer-events-none opacity-40" : ""
          }`}
        >
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => pressDigit(d)}
              className="flex h-14 items-center justify-center rounded-xl border border-[var(--line-strong)] bg-[var(--paper)] font-mono text-lg font-bold text-[var(--ink)] active:scale-95 active:bg-[var(--accent-soft)]"
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPin("")}
            className="flex h-14 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs font-medium text-[var(--ink-muted)]"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => pressDigit("0")}
            className="flex h-14 items-center justify-center rounded-xl border border-[var(--line-strong)] bg-[var(--paper)] font-mono text-lg font-bold text-[var(--ink)] active:scale-95"
          >
            0
          </button>
          <button
            type="button"
            aria-label="Backspace"
            onClick={() => setPin((p) => p.slice(0, -1))}
            className="flex h-14 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-secondary)]"
          >
            <Delete className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
