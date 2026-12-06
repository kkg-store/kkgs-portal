"use client";

import { useState } from "react";
import { Bell, CheckCheck, Clock, PackageCheck, ShoppingBag, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

export type DukaanNotificationKind =
  | "PAYMENT_PENDING"
  | "ORDER_READY"
  | "CART_REMINDER"
  | "EVENT_LIVE";

export interface DukaanNotification {
  id: string;
  kind: DukaanNotificationKind;
  title: string;
  message: string;
  timeAgo: string;
  read: boolean;
}

const INITIAL_NOTIFICATIONS: DukaanNotification[] = [
  {
    id: "n1",
    kind: "PAYMENT_PENDING",
    title: "Payment Pending Manual Verify",
    message: "Easypaisa TID #88412 (Rs 1,450) awaiting staff confirmation.",
    timeAgo: "2m ago",
    read: false,
  },
  {
    id: "n2",
    kind: "ORDER_READY",
    title: "Order Ready for Pickup / Dispatch",
    message: "Order #TRK-4821 packed by Usman Raza · Shelf B2.",
    timeAgo: "11m ago",
    read: false,
  },
  {
    id: "n3",
    kind: "CART_REMINDER",
    title: "Items Left in Your Thaila",
    message: "You left 2 items in your Rashan cart. Use code KKGS10 for 10% off.",
    timeAgo: "1h ago",
    read: false,
  },
  {
    id: "n4",
    kind: "EVENT_LIVE",
    title: "Jumma & Rashan Sale Live",
    message: "Free Mohalla Delivery on orders above Rs 2,000 today.",
    timeAgo: "3h ago",
    read: true,
  },
];

export function NotificationCenterBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<DukaanNotification[]>(INITIAL_NOTIFICATIONS);

  const unreadCount = items.filter((n) => !n.read).length;

  function markAllRead() {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  function renderIcon(kind: DukaanNotificationKind) {
    if (kind === "PAYMENT_PENDING") return <Clock className="h-3.5 w-3.5 text-[var(--warning)]" />;
    if (kind === "ORDER_READY") return <PackageCheck className="h-3.5 w-3.5 text-[var(--success)]" />;
    if (kind === "CART_REMINDER") return <ShoppingBag className="h-3.5 w-3.5 text-[var(--kkgs-pine)]" />;
    return <Sparkles className="h-3.5 w-3.5 text-[var(--brass-light)]" />;
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        className="relative inline-flex items-center justify-center rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] p-2 text-[var(--kkgs-pine)] hover:bg-[var(--muted-bg)]"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 ? (
          <span className="absolute -end-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--danger)] px-1 font-mono text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        ) : null}
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            className="absolute end-0 z-50 mt-2 w-80 rounded-2xl border border-[var(--line-strong)] bg-[var(--surface)] p-3 shadow-[var(--shadow-lg)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-2">
              <span className="text-xs font-bold text-[var(--ink)]">
                KKGS Notifications ({unreadCount} unread)
              </span>
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--kkgs-pine)] hover:underline"
              >
                <CheckCheck className="h-3 w-3" /> Mark all read
              </button>
            </div>
            <div className="mt-2 max-h-72 space-y-2 overflow-y-auto">
              {items.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() =>
                    setItems((prev) =>
                      prev.map((x) => (x.id === n.id ? { ...x, read: true } : x))
                    )
                  }
                  className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                    n.read
                      ? "border-[var(--line)] bg-[var(--paper)]/50 opacity-75"
                      : "border-[var(--kkgs-pine)]/30 bg-[var(--accent-soft)]/30"
                  }`}
                >
                  <span className="mt-0.5 shrink-0">{renderIcon(n.kind)}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-bold text-[var(--ink)]">
                        {n.title}
                      </p>
                      <span className="shrink-0 font-mono text-[10px] text-[var(--ink-muted)]">
                        {n.timeAgo}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">
                      {n.message}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
