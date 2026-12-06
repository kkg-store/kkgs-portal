"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Check, Eye, EyeOff, ShieldCheck } from "lucide-react";
import {
  Button,
  type DoodleStatus,
  LanguageSwitcher,
  MOTION_EASE,
  PakistaniShopkeeperDoodle,
  PaperPineShaderBackground,
  PIXEL_FPS,
  PixelLoader,
  PixelSprite,
  resolveTransition,
  useMotion,
} from "@dukaan/ui";

export default function SignUpPage() {
  const router = useRouter();
  const { effectiveMode } = useMotion();
  const [stage, setStage] = useState<"FORM" | "SENDING" | "VERIFY" | "VERIFYING" | "SUCCESS">("FORM");
  const [shopName, setShopName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const strength =
    (password.length >= 8 ? 1 : 0) +
    (/[A-Z]/.test(password) ? 1 : 0) +
    (/\d/.test(password) ? 1 : 0) +
    (/[^A-Za-z0-9]/.test(password) ? 1 : 0);

  const strengthLabels = ["Weak", "Fair", "Good", "Strong"];
  const strengthColors = [
    "bg-[var(--danger)]",
    "bg-[var(--warning)]",
    "bg-[var(--primary)]",
    "bg-[var(--success)]",
  ];

  function handleCreateAccount(e: React.FormEvent) {
    e.preventDefault();
    setStage("SENDING");
    window.setTimeout(() => {
      setStage("VERIFY");
      window.setTimeout(() => inputRefs.current[0]?.focus(), 80);
    }, 650);
  }

  function handleOtpChange(idx: number, val: string) {
    const clean = val.replace(/\D/g, "");
    const next = [...otp];
    next[idx] = clean.slice(-1);
    setOtp(next);
    if (clean && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    } else if (next.every((d) => d.length === 1)) {
      setStage("VERIFYING");
      window.setTimeout(() => {
        setStage("SUCCESS");
        window.setTimeout(() => router.push("/app/onboarding"), 650);
      }, 500);
    }
  }

  const doodleStatus: DoodleStatus =
    stage === "SENDING"
      ? "SENDING_OTP"
      : stage === "VERIFY"
      ? "VERIFY_OTP"
      : stage === "VERIFYING"
      ? "VERIFYING_OTP"
      : stage === "SUCCESS"
      ? "VERIFIED"
      : password.length > 0 && password.length < 4
      ? "ERROR"
      : password.length >= 4
      ? "VALID"
      : "IDLE";

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <PaperPineShaderBackground variant="auth" />

      <div className="mb-6 flex w-full max-w-5xl items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-[var(--ink)]"
        >
          <PixelSprite name="shop-front" size={20} animate={false} />
          <span>KKGS Dukaan</span>
        </Link>
        <LanguageSwitcher />
      </div>

      <div className="grid w-full max-w-5xl items-center gap-8 lg:grid-cols-[1fr_440px]">
        <div className="flex items-center justify-center rounded-[20px] border border-[var(--line)] bg-[var(--surface)]/70 p-6 backdrop-blur-md">
          <PakistaniShopkeeperDoodle
            hideEyes={showPassword}
            status={doodleStatus}
            email={email || "owner@alnoor-dukaan.pk"}
            purpose="SIGN_UP"
          />
        </div>

        <motion.div
          layout={effectiveMode === "FULL"}
          initial={effectiveMode === "FULL" ? { opacity: 0, y: 18 } : { opacity: 0 }}
          animate={{ opacity: 1, y: 0 }}
          transition={resolveTransition(effectiveMode, { duration: 0.35, ease: MOTION_EASE.out })}
          className="w-full max-w-[440px] justify-self-center rounded-[20px] border border-[var(--line-strong)] bg-[var(--surface)]/95 p-6 shadow-[var(--shadow-lg)] backdrop-blur-md sm:p-8"
        >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line-strong)] bg-[var(--muted-bg)]">
            <PixelSprite
              name={stage === "SENDING" ? "envelope" : stage === "SUCCESS" ? "check" : "shop-front"}
              size={24}
              fps={PIXEL_FPS.crisp}
              animate={stage === "SENDING"}
            />
          </div>
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-xl font-bold">
              {stage === "VERIFY" || stage === "VERIFYING"
                ? "Verify your email OTP"
                : stage === "SUCCESS"
                ? "Account verified!"
                : "Create your shop account"}
            </h1>
            <p className="text-xs text-[var(--ink-muted)]">
              Free for 1 neighborhood shop · OTP verified
            </p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {stage === "FORM" || stage === "SENDING" ? (
            <motion.div
              key="signup-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-6 space-y-4"
            >
              {/* TOP: Google Button */}
              <Button
                type="button"
                variant="secondary"
                className="w-full"
                onClick={() => {
                  setStage("SENDING");
                  window.setTimeout(() => setStage("VERIFY"), 500);
                }}
              >
                <ShieldCheck className="h-4 w-4 text-[var(--primary)]" />
                Sign up with Google
              </Button>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-[var(--line)]" />
                <span className="mx-3 shrink text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                  or email &amp; password
                </span>
                <div className="flex-grow border-t border-[var(--line)]" />
              </div>

              <form onSubmit={handleCreateAccount} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)]">
                    Shop Name
                  </label>
                  <input
                    required
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="e.g. Al-Noor Karyana Store"
                    className="mt-1.5 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--paper)] px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)]">
                    Owner Email
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@example.com"
                    className="mt-1.5 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--paper)] px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)]">
                    Password
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      required
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-lg border border-[var(--line-strong)] bg-[var(--paper)] px-3 py-2 pe-10 text-sm outline-none focus:border-[var(--primary)]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute inset-y-0 end-2.5 flex items-center text-[var(--ink-muted)]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {password.length > 0 ? (
                    <div className="mt-2">
                      <div className="grid grid-cols-4 gap-1">
                        {[0, 1, 2, 3].map((i) => (
                          <div
                            key={i}
                            className={`h-1 rounded ${
                              i < strength
                                ? strengthColors[Math.max(0, strength - 1)]
                                : "bg-[var(--muted-bg)]"
                            }`}
                          />
                        ))}
                      </div>
                      <p className="mt-1 text-[11px] text-[var(--ink-muted)]">
                        Strength: {strengthLabels[Math.max(0, strength - 1)] ?? "Weak"}
                      </p>
                    </div>
                  ) : null}
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  loading={stage === "SENDING"}
                  className="w-full"
                >
                  {stage === "SENDING" ? "Sending verification OTP..." : "Create Account & Send OTP"}
                </Button>
              </form>

              <p className="pt-2 text-center text-xs text-[var(--ink-muted)]">
                Already have an account?{" "}
                <Link href="/sign-in" className="font-semibold text-[var(--primary)] hover:underline">
                  Sign in
                </Link>
              </p>
            </motion.div>
          ) : stage === "VERIFY" || stage === "VERIFYING" ? (
            <motion.div
              key="signup-otp"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 space-y-4"
            >
              <p className="text-xs text-[var(--ink-secondary)]">
                Enter the 6-digit OTP sent to <strong>{email || "your email"}</strong> to activate your store.
              </p>
              <div dir="ltr" className="flex justify-between gap-2">
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      inputRefs.current[i] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    disabled={stage === "VERIFYING"}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    className="h-14 w-12 rounded-[10px] border border-[var(--line-strong)] bg-[var(--paper)] text-center font-mono text-xl font-bold outline-none focus:border-2 focus:border-[var(--primary)]"
                  />
                ))}
              </div>
              {stage === "VERIFYING" ? (
                <div className="flex items-center justify-center gap-2 text-xs text-[var(--primary)]">
                  <PixelLoader />
                  <span>Verifying OTP...</span>
                </div>
              ) : null}
            </motion.div>
          ) : (
            <motion.div
              key="signup-success"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-6 flex flex-col items-center py-6 text-center"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--success-bg)] text-[var(--success)]">
                <Check className="h-7 w-7" strokeWidth={2.5} />
              </div>
              <p className="mt-3 text-sm font-semibold text-[var(--success)]">
                Verified — launching Shop Setup Wizard
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      </div>
    </div>
  );
}
