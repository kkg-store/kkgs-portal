"use client";

import React from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { MOTION_EASE } from "../motion/tokens";
import { resolveTransition, useMotion } from "../motion/MotionProvider";
import { PixelLoader } from "../motion/MotionPrimitives";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "destructive"
  | "link"
  | "pixel";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  success?: boolean;
  children: React.ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  success = false,
  disabled,
  className = "",
  children,
  ...rest
}: ButtonProps) {
  const { effectiveMode } = useMotion();
  const isDisabled = disabled || loading;

  const sizeCls =
    size === "sm"
      ? "px-3 py-1.5 text-xs"
      : size === "lg"
      ? "px-5 py-3 text-base"
      : "px-4 py-2 text-sm";

  const variantCls: Record<ButtonVariant, string> = {
    primary:
      "rounded-lg bg-[var(--kkgs-pine)] text-white hover:bg-[var(--primary-hover)] shadow-[var(--shadow-sm)]",
    secondary:
      "rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--accent-soft)]",
    ghost:
      "rounded-lg bg-transparent text-[var(--ink-secondary)] hover:bg-[var(--accent-soft)] hover:text-[var(--ink)]",
    destructive:
      "rounded-lg bg-[var(--danger)] text-white hover:opacity-95 shadow-[var(--shadow-sm)]",
    link: "bg-transparent text-[var(--kkgs-pine)] underline-offset-4 hover:underline px-0 py-0",
    pixel:
      "rounded-none border-2 border-[var(--kkgs-pine)] bg-[var(--surface)] text-[var(--kkgs-pine)] font-semibold shadow-[3px_3px_0_0_var(--kkgs-pine)] hover:shadow-[4px_4px_0_0_var(--kkgs-pine)]",
  };

  const successOverride = success
    ? "!bg-[var(--success)] !text-white !border-[var(--success)]"
    : "";

  return (
    <motion.button
      whileTap={
        !isDisabled && effectiveMode === "FULL"
          ? variant === "pixel"
            ? { x: 3, y: 3, boxShadow: "0px 0px 0px 0px var(--kkgs-pine)" }
            : { scale: 0.98 }
          : undefined
      }
      whileHover={
        !isDisabled && effectiveMode === "FULL" && variant === "pixel"
          ? { x: -1, y: -1 }
          : undefined
      }
      transition={resolveTransition(effectiveMode, {
        duration: 0.08,
        ease: MOTION_EASE.out,
      })}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] disabled:cursor-not-allowed disabled:opacity-55 ${sizeCls} ${variantCls[variant]} ${successOverride} ${className}`}
      {...(rest as Record<string, unknown>)}
    >
      {loading ? <PixelLoader /> : null}
      {success ? <Check className="h-4 w-4" strokeWidth={2.25} /> : null}
      <span className={loading ? "opacity-85" : ""}>{children}</span>
    </motion.button>
  );
}
