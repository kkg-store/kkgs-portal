"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Command,
  Menu,
  Sparkles,
  Store,
  X,
} from "lucide-react";
import { LanguageSwitcher } from "../LanguageSwitcher";
import { MOTION_EASE, MOTION_SPRING } from "../motion/tokens";
import { resolveTransition, useMotion } from "../motion/MotionProvider";
import { PixelSprite, SyncPill, type SyncStatus } from "../motion/MotionPrimitives";

export interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  badge?: string;
}

export function AppShell({
  shopName = "Al-Noor Karyana & General Store",
  roleLabel = "Owner / Manager",
  activeHref,
  navItems,
  syncStatus = "SYNCED",
  onOpenAi,
  onNavigate,
  children,
}: {
  shopName?: string;
  roleLabel?: string;
  activeHref: string;
  navItems: NavItem[];
  syncStatus?: SyncStatus;
  onOpenAi?: () => void;
  onNavigate?: (href: string) => void;
  children: React.ReactNode;
}) {
  const { effectiveMode, isRtl } = useMotion();
  const [collapsed, setCollapsed] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setCmdOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const filteredNav = navItems.filter((item) =>
    item.label.toLowerCase().includes(cmdQuery.toLowerCase())
  );

  const navigate = (href: string) => {
    setCmdOpen(false);
    setMobileMoreOpen(false);
    if (onNavigate) {
      onNavigate(href);
    } else {
      window.location.href = href;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      {/* Desktop Sidebar */}
      <aside
        style={{ width: collapsed ? 72 : 248 }}
        className="no-print fixed inset-y-0 start-0 z-30 hidden flex-col border-e border-[var(--line)] bg-[var(--surface)] transition-[width] duration-200 md:flex"
      >
        <div className="flex h-14 items-center justify-between border-b border-[var(--line)] px-3">
          <div className="flex items-center gap-2 overflow-hidden">
            <PixelSprite name="shop-front" size={22} animate={false} />
            {!collapsed ? (
              <span className="truncate text-sm font-bold text-[var(--kkgs-pine)]">
                {shopName}
              </span>
            ) : null}
          </div>
          <button
            type="button"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed((c) => !c)}
            className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--muted-bg)]"
          >
            {collapsed ? (
              isRtl ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />
            ) : isRtl ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto p-2">
          {navItems.map((item) => {
            const active = activeHref === item.href || (item.href !== "/app" && activeHref.startsWith(item.href));
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate(item.href);
                  }
                }}
                className={`relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "text-[var(--kkgs-pine)]"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--paper)] hover:text-[var(--ink)]"
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId={effectiveMode === "FULL" ? "sidebar-active-pill" : undefined}
                    transition={resolveTransition(effectiveMode, MOTION_SPRING.snappy)}
                    className="absolute inset-0 rounded-lg border-s-[3px] border-[var(--kkgs-pine)] bg-[var(--accent-soft)]/80"
                  />
                ) : null}
                <span className="relative z-10 shrink-0">{item.icon}</span>
                {!collapsed ? (
                  <span className="relative z-10 flex-1 truncate">{item.label}</span>
                ) : null}
                {!collapsed && item.badge ? (
                  <span className="relative z-10 rounded-full bg-[var(--paper)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--kkgs-pine)]">
                    {item.badge}
                  </span>
                ) : null}
              </a>
            );
          })}
        </nav>

        <div className="border-t border-[var(--line)] p-3">
          {!collapsed ? (
            <div className="text-xs">
              <p className="font-semibold text-[var(--ink)]">{roleLabel}</p>
              <p className="text-[var(--ink-muted)]">Paper, Pine &amp; Pixels</p>
            </div>
          ) : (
            <div className="flex justify-center">
              <Store className="h-4 w-4 text-[var(--kkgs-pine)]" />
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Column */}
      <div
        className={`flex min-h-screen flex-col transition-[padding] duration-200 ${
          collapsed ? "md:ps-[72px]" : "md:ps-[248px]"
        }`}
      >
        {/* Top Header */}
        <header
          className={`no-print sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-[var(--line)] px-4 transition-all duration-150 ${
            scrolled
              ? "bg-[var(--surface)]/95 shadow-[var(--shadow-sm)] backdrop-blur-sm"
              : "bg-[var(--paper)]"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--success)]/30 bg-[var(--success-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--success)]">
              <span className="relative flex h-2 w-2">
                <span className="shop-beacon absolute inline-flex h-full w-full rounded-full bg-[var(--success)]" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--success)]" />
              </span>
              Shop Open
            </span>
            <SyncPill status={syncStatus} />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="hidden items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--ink-muted)] hover:border-[var(--kkgs-pine)] sm:inline-flex"
            >
              <Command className="h-3.5 w-3.5" />
              <span>Quick Command</span>
              <kbd className="rounded bg-[var(--muted-bg)] px-1 py-0.5 font-mono text-[10px]">
                Ctrl+K
              </kbd>
            </button>

            {onOpenAi ? (
              <button
                type="button"
                onClick={onOpenAi}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--kkgs-pine)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--kkgs-pine)] hover:bg-[var(--accent-soft)]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>AI Copilot</span>
              </button>
            ) : null}

            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative rounded-lg border border-[var(--line)] bg-[var(--surface)] p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--accent-soft)]"
              >
                <Bell className="h-4 w-4" strokeWidth={1.75} />
                <span className="absolute -end-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--kkgs-pine)] text-[10px] font-bold text-white">
                  2
                </span>
              </button>
              {notifOpen ? (
                <div className="absolute end-0 mt-2 w-72 rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] p-3 text-xs shadow-[var(--shadow-lg)]">
                  <div className="flex items-center justify-between font-semibold">
                    <span>Notifications</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-[var(--ink-muted)]"
                    >
                      Close
                    </button>
                  </div>
                  <ul className="mt-2 space-y-2">
                    <li className="rounded-lg bg-[var(--paper)] p-2">
                      <p className="font-medium text-[var(--ink)]">
                        Low Stock Alert: Super Kernel Basmati
                      </p>
                      <p className="text-[var(--ink-muted)]">
                        Below reorder point (12 kg left)
                      </p>
                    </li>
                    <li className="rounded-lg bg-[var(--paper)] p-2">
                      <p className="font-medium text-[var(--ink)]">
                        Promise Due Today: Tariq Mahmood
                      </p>
                      <p className="text-[var(--ink-muted)]">Rs 4,500 scheduled</p>
                    </li>
                  </ul>
                </div>
              ) : null}
            </div>

            <LanguageSwitcher />
          </div>
        </header>

        <main className="flex-1 pb-20 md:pb-8">{children}</main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav className="no-print fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[var(--line)] bg-[var(--surface)] py-2 md:hidden">
        {navItems.slice(0, 4).map((item) => {
          const active = activeHref === item.href;
          return (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate(item.href);
                }
              }}
              className={`flex flex-col items-center gap-0.5 text-[11px] font-medium ${
                active ? "text-[var(--kkgs-pine)]" : "text-[var(--ink-muted)]"
              }`}
            >
              {item.icon}
              <span className="max-w-[64px] truncate">{item.label}</span>
            </a>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMoreOpen(true)}
          className="flex flex-col items-center gap-0.5 text-[11px] font-medium text-[var(--ink-muted)]"
        >
          <Menu className="h-4 w-4" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile More Drawer */}
      <AnimatePresence>
        {mobileMoreOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#2C423F]/30 md:hidden"
            onClick={() => setMobileMoreOpen(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={resolveTransition(effectiveMode, MOTION_SPRING.drawer)}
              onClick={(e) => e.stopPropagation()}
              className="absolute inset-x-0 bottom-0 max-h-[75vh] overflow-y-auto rounded-t-2xl bg-[var(--surface)] p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold">All Surfaces &amp; Modules</h3>
                <button type="button" onClick={() => setMobileMoreOpen(false)}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {navItems.map((item) => (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => navigate(item.href)}
                    className="flex items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3 text-start text-xs font-medium"
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Command Palette (Ctrl+K) */}
      <AnimatePresence>
        {cmdOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-start justify-center bg-[#2C423F]/30 px-4 pt-20"
            onClick={() => setCmdOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -8 }}
              transition={resolveTransition(effectiveMode, {
                duration: 0.18,
                ease: MOTION_EASE.out,
              })}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] shadow-[var(--shadow-lg)]"
            >
              <div className="flex items-center gap-2 border-b border-[var(--line)] px-4 py-3">
                <Command className="h-4 w-4 text-[var(--ink-muted)]" />
                <input
                  autoFocus
                  value={cmdQuery}
                  onChange={(e) => setCmdQuery(e.target.value)}
                  placeholder="Jump to any module or surface..."
                  className="w-full bg-transparent text-sm outline-none"
                />
                <button
                  type="button"
                  onClick={() => setCmdOpen(false)}
                  className="rounded bg-[var(--muted-bg)] px-1.5 py-0.5 text-[10px] text-[var(--ink-muted)]"
                >
                  ESC
                </button>
              </div>
              <ul className="max-h-72 overflow-y-auto p-2">
                {filteredNav.map((item) => (
                  <li key={item.href}>
                    <button
                      type="button"
                      onClick={() => navigate(item.href)}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-start text-sm hover:bg-[var(--accent-soft)]"
                    >
                      {item.icon}
                      <span className="flex-1 font-medium">{item.label}</span>
                      <span className="font-mono text-xs text-[var(--ink-muted)]">
                        {item.href}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
