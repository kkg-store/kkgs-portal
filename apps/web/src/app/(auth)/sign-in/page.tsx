"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
} from "lucide-react";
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

type AuthStage =
  | "CREDENTIALS"
  | "FORGOT_EMAIL"
  | "SENDING_OTP"
  | "VERIFY_OTP"
  | "VERIFYING_OTP"
  | "RESET_NEW_PASSWORD"
  | "SUCCESS";

export default function SignInPage() {
  const router = useRouter();
  const { effectiveMode, dirSign } = useMotion();
  const [stage, setStage] = useState<AuthStage>("CREDENTIALS");
  const [flowReason, setFlowReason] = useState<"LOGIN" | "FORGOT">("LOGIN");
  const [email, setEmail] = useState("owner@alnoor-dukaan.pk");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [activeSlot, setActiveSlot] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [cooldown, setCooldown] = useState(60);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (stage !== "VERIFY_OTP" || cooldown <= 0) return;
    const t = window.setInterval(
      () => setCooldown((c) => Math.max(0, c - 1)),
      1000
    );
    return () => window.clearInterval(t);
  }, [stage, cooldown]);

  function sendOtpFlow(reason: "LOGIN" | "FORGOT") {
    setErrorMsg(null);
    if (!email.includes("@")) {
      setErrorMsg("Enter a valid email address.");
      setShakeKey((k) => k + 1);
      return;
    }
    if (reason === "LOGIN" && password.length < 4) {
      setErrorMsg("Enter your password (min 4 characters).");
      setShakeKey((k) => k + 1);
      return;
    }
    setFlowReason(reason);
    setStage("SENDING_OTP");
    window.setTimeout(() => {
      setCooldown(60);
      setOtp(["", "", "", "", "", ""]);
      setStage("VERIFY_OTP");
      window.setTimeout(() => inputRefs.current[0]?.focus(), 80);
    }, 650);
  }

  function verifyCode(digits: string[]) {
    const code = digits.join("");
    if (code.length < 6) return;
    setErrorMsg(null);
    setStage("VERIFYING_OTP");
    window.setTimeout(() => {
      if (code === "000000") {
        setStage("VERIFY_OTP");
        setErrorMsg("That code did not match. Try any 6 digits (or 000000 to test error).");
        setShakeKey((k) => k + 1);
        setOtp(["", "", "", "", "", ""]);
        inputRefs.current[0]?.focus();
      } else if (flowReason === "FORGOT") {
        setStage("RESET_NEW_PASSWORD");
      } else {
        setStage("SUCCESS");
        window.setTimeout(() => router.push("/app"), 650);
      }
    }, 550);
  }

  function handleOtpChange(idx: number, val: string) {
    const clean = val.replace(/\D/g, "");
    if (!clean) {
      const next = [...otp];
      next[idx] = "";
      setOtp(next);
      return;
    }
    if (clean.length > 1) {
      const pasted = clean.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      pasted.forEach((d, i) => {
        next[i] = d;
      });
      setOtp(next);
      if (pasted.length === 6) verifyCode(next);
      return;
    }
    const next = [...otp];
    next[idx] = clean;
    setOtp(next);
    if (idx < 5) {
      setActiveSlot(idx + 1);
      inputRefs.current[idx + 1]?.focus();
    } else {
      verifyCode(next);
    }
  }

  const maskedEmail = email.replace(/(.{1,2}).*(@.*)/, "$1***$2");

  const doodleStatus: DoodleStatus =
    stage === "SENDING_OTP"
      ? "SENDING_OTP"
      : stage === "VERIFY_OTP"
      ? errorMsg
        ? "ERROR"
        : "VERIFY_OTP"
      : stage === "VERIFYING_OTP"
      ? "VERIFYING_OTP"
      : stage === "SUCCESS"
      ? "VERIFIED"
      : errorMsg
      ? "ERROR"
      : password.length >= 4
      ? "VALID"
      : "IDLE";

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <PaperPineShaderBackground variant="auth" />

      {/* Top Auth Bar */}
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

      {/* Two-column layout: Left Pakistani Shopkeeper Doodle, Right Auth Card */}
      <div className="grid w-full max-w-5xl items-center gap-8 lg:grid-cols-[1fr_440px]">
        <div className="flex items-center justify-center rounded-[20px] border border-[var(--line)] bg-[var(--surface)]/70 p-6 backdrop-blur-md">
          <PakistaniShopkeeperDoodle
            hideEyes={showPassword}
            status={doodleStatus}
            email={email}
            purpose={flowReason === "FORGOT" ? "RESET_PASSWORD" : "SIGN_IN"}
          />
        </div>

        {/* 440px Auth Card */}
        <motion.div
          layout={effectiveMode === "FULL"}
          initial={effectiveMode === "FULL" ? { opacity: 0, y: 18, scale: 0.98 } : { opacity: 0 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={resolveTransition(effectiveMode, {
            duration: 0.38,
            ease: MOTION_EASE.out,
          })}
          className="w-full max-w-[440px] justify-self-center rounded-[20px] border border-[var(--line-strong)] bg-[var(--surface)]/95 p-6 shadow-[var(--shadow-lg)] backdrop-blur-md sm:p-8"
        >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line-strong)] bg-[var(--muted-bg)]">
            <PixelSprite
              name={
                stage === "SENDING_OTP"
                  ? "envelope"
                  : stage === "SUCCESS"
                  ? "check"
                  : "key"
              }
              size={24}
              fps={PIXEL_FPS.crisp}
              animate={stage === "SENDING_OTP"}
            />
          </div>
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-xl font-bold text-[var(--ink)]">
              {stage === "VERIFY_OTP" || stage === "VERIFYING_OTP"
                ? `Verify OTP sent to ${maskedEmail}`
                : stage === "FORGOT_EMAIL"
                ? "Reset your password"
                : stage === "RESET_NEW_PASSWORD"
                ? "Set a new password"
                : stage === "SUCCESS"
                ? "Verified — opening workspace"
                : "Sign in to KKGS Dukaan"}
            </h1>
            <p className="text-xs text-[var(--ink-muted)]">
              {stage === "CREDENTIALS"
                ? "2-Step OTP verification on every sign-in"
                : "Obsidian, Blue & Emerald · Secure Session"}
            </p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {stage === "CREDENTIALS" || stage === "SENDING_OTP" ? (
            <motion.div
              key="credentials"
              initial={effectiveMode === "FULL" ? { opacity: 0, x: 12 * dirSign } : { opacity: 0 }}
              animate={{ opacity: 1, x: 0 }}
              exit={effectiveMode === "FULL" ? { opacity: 0, x: -12 * dirSign } : { opacity: 0 }}
              transition={resolveTransition(effectiveMode, { duration: 0.2 })}
              className="mt-6 space-y-4"
            >
              {/* TOP: Google Button */}
              <Button
                type="button"
                variant="secondary"
                className="w-full justify-center py-2.5"
                onClick={() => {
                  setStage("SENDING_OTP");
                  window.setTimeout(() => {
                    setFlowReason("LOGIN");
                    setStage("VERIFY_OTP");
                  }, 500);
                }}
              >
                <ShieldCheck className="h-4 w-4 text-[var(--primary)]" />
                Continue with Google
              </Button>

              {/* Divider */}
              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-[var(--line)]" />
                <span className="mx-3 shrink text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                  or email &amp; password
                </span>
                <div className="flex-grow border-t border-[var(--line)]" />
              </div>

              {/* UNDER IT: Email + Password */}
              <motion.form
                key={shakeKey}
                animate={
                  errorMsg && effectiveMode === "FULL"
                    ? { x: [0, -7, 6, -4, 2, 0] }
                    : undefined
                }
                transition={{ duration: 0.3 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  sendOtpFlow("LOGIN");
                }}
                className="space-y-3.5"
              >
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    readOnly={stage === "SENDING_OTP"}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@alnoor-dukaan.pk"
                    className="mt-1.5 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--paper)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-medium text-[var(--ink-secondary)]">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg(null);
                        setStage("FORGOT_EMAIL");
                      }}
                      className="text-xs font-medium text-[var(--primary)] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative mt-1.5">
                    <input
                      type={showPassword ? "text" : "password"}
                      readOnly={stage === "SENDING_OTP"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-lg border border-[var(--line-strong)] bg-[var(--paper)] px-3 py-2 pe-10 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute inset-y-0 end-2.5 flex items-center text-[var(--ink-muted)]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {errorMsg ? (
                  <p
                    aria-live="polite"
                    className="flex items-center gap-1.5 text-xs text-[var(--danger)]"
                  >
                    <AlertCircle className="h-3.5 w-3.5" />
                    {errorMsg}
                  </p>
                ) : null}

                <Button
                  type="submit"
                  variant="primary"
                  loading={stage === "SENDING_OTP"}
                  className="w-full"
                >
                  {stage === "SENDING_OTP"
                    ? "Sending OTP code..."
                    : "Sign In & Send OTP"}
                </Button>
              </motion.form>

              {/* Sign Up & Counter PIN */}
              <div className="flex items-center justify-between border-t border-[var(--line)] pt-4 text-xs text-[var(--ink-muted)]">
                <span>
                  New here?{" "}
                  <Link
                    href="/sign-up"
                    className="font-semibold text-[var(--primary)] hover:underline"
                  >
                    Create account (Sign Up)
                  </Link>
                </span>
                <Link href="/counter/lock" className="hover:underline">
                  Counter PIN
                </Link>
              </div>
            </motion.div>
          ) : stage === "FORGOT_EMAIL" ? (
            <motion.form
              key="forgot"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              onSubmit={(e) => {
                e.preventDefault();
                sendOtpFlow("FORGOT");
              }}
              className="mt-6 space-y-4"
            >
              <p className="text-xs text-[var(--ink-secondary)]">
                Enter your account email. We will send a 6-digit OTP to verify your identity before resetting your password.
              </p>
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)]">
                  Account Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--paper)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]"
                />
              </div>
              {errorMsg ? (
                <p className="text-xs text-[var(--danger)]">{errorMsg}</p>
              ) : null}
              <Button type="submit" variant="primary" className="w-full">
                Send Reset OTP
              </Button>
              <button
                type="button"
                onClick={() => setStage("CREDENTIALS")}
                className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
              </button>
            </motion.form>
          ) : stage === "VERIFY_OTP" || stage === "VERIFYING_OTP" ? (
            <motion.div
              key="otp-verify"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 space-y-4"
            >
              <motion.div
                key={shakeKey}
                animate={
                  errorMsg && effectiveMode === "FULL"
                    ? { x: [0, -10, 9, -6, 4, -2, 0] }
                    : undefined
                }
                transition={{ duration: 0.34 }}
                dir="ltr"
                className="flex justify-between gap-2"
              >
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      inputRefs.current[i] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={i === 0 ? "one-time-code" : "off"}
                    maxLength={6}
                    value={digit}
                    disabled={stage === "VERIFYING_OTP"}
                    onFocus={() => setActiveSlot(i)}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Backspace" && !otp[i] && i > 0) {
                        inputRefs.current[i - 1]?.focus();
                      }
                    }}
                    className={`h-14 w-12 rounded-[10px] border text-center font-mono text-xl font-bold tabular-nums outline-none transition-colors ${
                      errorMsg
                        ? "border-[var(--danger)] bg-[var(--danger-bg)]"
                        : activeSlot === i
                        ? "border-2 border-[var(--primary)] bg-[var(--paper)]"
                        : "border-[var(--line-strong)] bg-[var(--muted-bg)]"
                    }`}
                  />
                ))}
              </motion.div>

              {stage === "VERIFYING_OTP" ? (
                <div className="flex items-center justify-center gap-2 text-xs text-[var(--primary)]">
                  <PixelLoader />
                  <span>Verifying your OTP code...</span>
                </div>
              ) : null}

              {errorMsg ? (
                <p aria-live="polite" className="text-center text-xs text-[var(--danger)]">
                  {errorMsg}
                </p>
              ) : (
                <p className="text-center text-xs text-[var(--ink-muted)]">
                  Enter any 6 digits (e.g. <span className="font-mono text-[var(--ink)]">123456</span>) to verify.
                </p>
              )}

              <div className="flex items-center justify-between pt-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setStage("CREDENTIALS");
                    setErrorMsg(null);
                  }}
                  className="text-[var(--ink-muted)] hover:underline"
                >
                  Change email
                </button>
                <span className="font-mono text-[var(--ink-secondary)]">
                  {cooldown > 0 ? (
                    `Resend in ${cooldown}s`
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCooldown(60)}
                      className="font-semibold text-[var(--primary)] hover:underline"
                    >
                      Resend OTP
                    </button>
                  )}
                </span>
              </div>
            </motion.div>
          ) : stage === "RESET_NEW_PASSWORD" ? (
            <motion.form
              key="reset-pw"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={(e) => {
                e.preventDefault();
                if (newPassword.length < 6) {
                  setErrorMsg("New password must be at least 6 characters.");
                  return;
                }
                setStage("SUCCESS");
                window.setTimeout(() => router.push("/app"), 650);
              }}
              className="mt-6 space-y-4"
            >
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)]">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="mt-1.5 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--paper)] px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
                />
              </div>
              {errorMsg ? (
                <p className="text-xs text-[var(--danger)]">{errorMsg}</p>
              ) : null}
              <Button type="submit" variant="primary" className="w-full">
                <KeyRound className="h-4 w-4" />
                Save New Password &amp; Sign In
              </Button>
            </motion.form>
          ) : (
            <motion.div
              key="otp-success"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-6 flex flex-col items-center py-6 text-center"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--success-bg)] text-[var(--success)]">
                <Check className="h-7 w-7" strokeWidth={2.5} />
              </div>
              <p className="mt-3 text-sm font-semibold text-[var(--success)]">
                OTP Verified — opening your workspace
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      </div>
    </div>
  );
}
