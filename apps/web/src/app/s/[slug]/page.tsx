"use client";

import { use, useState } from "react";
import Link from "next/link";
import { ShoppingCart, Sparkles, Store } from "lucide-react";
import {
  Button,
  EmptyStateDoodle,
  KkgsAnimatedLogo,
  LanguageSwitcher,
  LiveEventTopBanner,
  ManualPaymentVerifySequence,
  OrderPackingTruckSequence,
  StatusPill,
} from "@dukaan/ui";
import { formatPkr, paisa } from "@dukaan/domain";
import { PAYMENT_METHOD_META, type PaymentMethodType } from "@dukaan/contracts";
import { SAMPLE_ITEMS } from "../../../lib/store/demoSeed";
import { applyCouponCode } from "../../../lib/coupons/coupons";
import {
  buildRashanBundle,
  getAlternativesForMissingItem,
  parseParchiText,
} from "../../../lib/parchi/parser";
import { AiCopilotDrawer } from "../../../components/AiCopilotDrawer";
import { NotificationCenterBell } from "../../../components/NotificationCenterBell";

export default function StorefrontPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = params ? use(params) : { slug: "al-noor" };
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [orderPlacedCode, setOrderPlacedCode] = useState<string | null>(null);
  const [lastOrderTotal, setLastOrderTotal] = useState<string>("");
  const [lastOrderPayment, setLastOrderPayment] = useState<{
    method: PaymentMethodType;
    ref: string;
  } | null>(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [parchiText, setParchiText] = useState("");
  const [parchiImageUrl, setParchiImageUrl] = useState<string | null>(null);
  const [parchiTab, setParchiTab] = useState<"MATCHED" | "REMAINING">("MATCHED");
  const [selectedAlts, setSelectedAlts] = useState<Record<string, string>>({});
  const [resolvedRemaining, setResolvedRemaining] = useState<Record<string, boolean>>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>("COD");
  const [manualTxRef, setManualTxRef] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCouponCode, setAppliedCouponCode] = useState("");
  const [newsletterContact, setNewsletterContact] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<string | null>(null);
  const [rashanBudgetPaisa, setRashanBudgetPaisa] = useState(500000);

  const parchiResult = parchiText.trim()
    ? parseParchiText(parchiText, SAMPLE_ITEMS)
    : null;
  const remainingLines = (parchiResult?.unmatched ?? []).filter(
    (line) => !resolvedRemaining[line]
  );
  const rashanBundle = buildRashanBundle(rashanBudgetPaisa, SAMPLE_ITEMS);

  const items = SAMPLE_ITEMS.filter(
    (i) =>
      i.name.toLowerCase().includes(query.toLowerCase()) ||
      i.nameUr.includes(query)
  );

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartTotalPaisa = Object.entries(cart).reduce((sum, [id, qty]) => {
    const item = SAMPLE_ITEMS.find((i) => i.id === id);
    return sum + (item ? item.unitPricePaisa * qty : 0);
  }, 0);
  const couponEval = appliedCouponCode
    ? applyCouponCode(appliedCouponCode, cartTotalPaisa)
    : { ok: false, discountPaisa: 0, netTotalPaisa: cartTotalPaisa };

  return (
    <div className="min-h-screen bg-[var(--paper)] pb-28">
      <LiveEventTopBanner />
      <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[var(--surface)] px-4 py-3">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <KkgsAnimatedLogo size="sm" showFullName />
            <span className="hidden text-[11px] text-[var(--ink-muted)] sm:inline">
              ({slug}) · Same-day Mohalla Delivery
            </span>
          </div>
          <div className="flex items-center gap-2">
            <NotificationCenterBell />
            <LanguageSwitcher />
            <Link
              href="/me"
              className="rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-xs font-medium"
            >
              My Account
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        {/* Today's Rates Board (S05) */}
        <div className="mb-6 rounded-xl border border-[var(--kkgs-pine)]/30 bg-[var(--accent-soft)]/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StatusPill label="Today's Rates Board (S05)" tone="pine" />
            <span className="font-mono text-xs text-[var(--ink-secondary)]">
              Basmati Rs 340/kg · Sugar Rs 155/kg · Atta 10kg Rs 1,450
            </span>
          </div>
        </div>

        {/* Monthly Rashan Bundle Builder & WhatsApp Parchi Parser */}
        <div className="mb-6 grid gap-4 md:grid-cols-2">
          <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[var(--kkgs-pine)]">
                Monthly Rashan Pack
              </h2>
              <div className="flex gap-1.5">
                {[500000, 1000000, 1500000].map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setRashanBudgetPaisa(b)}
                    className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                      rashanBudgetPaisa === b
                        ? "border-[var(--kkgs-pine)] bg-[var(--accent-soft)] text-[var(--kkgs-pine)]"
                        : "border-[var(--line)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    Rs {(b / 100).toLocaleString()}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              {rashanBundle.items.length} staples · Total{" "}
              <strong className="font-mono text-[var(--kkgs-pine)]">
                {formatPkr(paisa(rashanBundle.totalPaisa))}
              </strong>
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setCart((prev) => {
                    const next = { ...prev };
                    for (const line of rashanBundle.items) {
                      next[line.item.id] = (next[line.item.id] ?? 0) + line.qty;
                    }
                    return next;
                  });
                }}
              >
                Add Rashan Pack
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  try {
                    const saved = window.localStorage.getItem("dukaan.lastRashan");
                    if (saved) setCart(JSON.parse(saved) as Record<string, number>);
                  } catch {
                    // ignore storage errors
                  }
                }}
              >
                Repeat Last Month
              </Button>
            </div>
          </section>

          <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[var(--kkgs-pine)]">
                WhatsApp Parchi &amp; Photo Upload
              </h2>
              <label className="cursor-pointer rounded-md border border-[var(--line-strong)] bg-[var(--paper)] px-2.5 py-1 text-[11px] font-semibold text-[var(--kkgs-pine)] hover:bg-[var(--muted-bg)]">
                Upload Parchi
                <input
                  type="file"
                  accept="image/*,.txt"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (file.type.startsWith("text/") || file.name.endsWith(".txt")) {
                      file.text().then((txt) => setParchiText(txt));
                      setParchiImageUrl(null);
                    } else {
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === "string") {
                          setParchiImageUrl(reader.result);
                        }
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
              </label>
            </div>
            {parchiImageUrl ? (
              <div className="mt-2 flex items-center gap-3 rounded-lg border border-[var(--line)] bg-[var(--paper)] p-2">
                <img
                  src={parchiImageUrl}
                  alt="Uploaded parchi"
                  className="h-14 w-14 rounded object-cover"
                />
                <div className="flex-1 text-[11px] text-[var(--ink-secondary)]">
                  Parchi photo attached. Type or edit items below to match &amp; check alternatives.
                </div>
                <button
                  type="button"
                  onClick={() => setParchiImageUrl(null)}
                  className="text-[11px] font-semibold text-[var(--danger)] underline"
                >
                  Remove
                </button>
              </div>
            ) : null}
            <textarea
              rows={2}
              value={parchiText}
              onChange={(e) => {
                setParchiText(e.target.value);
                setResolvedRemaining({});
              }}
              placeholder="Paste or type list: e.g. 2kg chawal, 1 oil, lemon max bar"
              className="mt-2 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--paper)] px-3 py-1.5 text-xs outline-none focus:border-[var(--kkgs-pine)]"
            />
            {parchiResult ? (
              <div className="mt-3 space-y-2">
                <div className="flex items-center gap-2 border-b border-[var(--line)] pb-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setParchiTab("MATCHED")}
                    className={`rounded px-2 py-0.5 font-semibold ${
                      parchiTab === "MATCHED"
                        ? "bg-[var(--accent-soft)] text-[var(--kkgs-pine)]"
                        : "text-[var(--ink-muted)]"
                    }`}
                  >
                    Matched ({parchiResult.matched.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setParchiTab("REMAINING")}
                    className={`rounded px-2 py-0.5 font-semibold ${
                      parchiTab === "REMAINING"
                        ? "bg-[var(--warning-bg)] text-[var(--warning)]"
                        : "text-[var(--ink-muted)]"
                    }`}
                  >
                    Remaining Items ({remainingLines.length})
                  </button>
                </div>

                {parchiTab === "MATCHED" ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--ink-secondary)]">
                      {parchiResult.matched.length > 0
                        ? parchiResult.matched.map((m) => `${m.qty}x ${m.item.name}`).join(", ")
                        : "No matched items yet."}
                    </span>
                    {parchiResult.matched.length > 0 ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setCart((prev) => {
                            const next = { ...prev };
                            for (const m of parchiResult.matched) {
                              next[m.item.id] = (next[m.item.id] ?? 0) + m.qty;
                            }
                            return next;
                          });
                        }}
                      >
                        Add Matched to Cart
                      </Button>
                    ) : null}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {remainingLines.length === 0 ? (
                      <p className="text-xs text-[var(--success)]">
                        All requested items are matched or resolved!
                      </p>
                    ) : (
                      remainingLines.map((line) => {
                        const alts = getAlternativesForMissingItem(line, SAMPLE_ITEMS);
                        const chosenId = selectedAlts[line] ?? alts[0]?.id ?? "";
                        return (
                          <div
                            key={line}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--warning)]/30 bg-[var(--warning-bg)]/40 p-2 text-xs"
                          >
                            <span className="font-medium text-[var(--ink)]">
                              {line} <span className="text-[10px] text-[var(--ink-muted)]">(Not in stock)</span>
                            </span>
                            <div className="flex items-center gap-1.5">
                              <select
                                aria-label={`Alternatives for ${line}`}
                                value={chosenId}
                                onChange={(e) =>
                                  setSelectedAlts((prev) => ({
                                    ...prev,
                                    [line]: e.target.value,
                                  }))
                                }
                                className="rounded border border-[var(--line-strong)] bg-[var(--surface)] px-2 py-1 text-[11px]"
                              >
                                {alts.map((alt) => (
                                  <option key={alt.id} value={alt.id}>
                                    Alternatives: {alt.name} ({formatPkr(paisa(alt.unitPricePaisa))})
                                  </option>
                                ))}
                              </select>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => {
                                  if (!chosenId) return;
                                  setCart((prev) => ({
                                    ...prev,
                                    [chosenId]: (prev[chosenId] ?? 0) + 1,
                                  }));
                                  setResolvedRemaining((prev) => ({
                                    ...prev,
                                    [line]: true,
                                  }));
                                }}
                              >
                                Choose
                              </Button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            ) : null}
          </section>
        </div>

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search items in English or اردو..."
          className="mb-6 w-full rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] px-4 py-2.5 text-sm outline-none focus:border-[var(--kkgs-pine)]"
        />

        {items.length === 0 ? (
          <EmptyStateDoodle
            kind="empty-thaila"
            title="No matching items in thaila"
            subtitle="Try searching in English, Roman Urdu, or paste a WhatsApp parchi above."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]"
              >
                <div>
                  <p className="text-[10px] font-mono text-[var(--ink-muted)]">
                    {item.category}
                  </p>
                  <h2 className="mt-1 font-semibold text-[var(--ink)]">{item.name}</h2>
                  <p className="text-xs text-[var(--ink-muted)]">{item.nameUr}</p>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-[var(--kkgs-pine)]">
                    {formatPkr(paisa(item.unitPricePaisa))}
                  </span>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setCart((prev) => ({
                        ...prev,
                        [item.id]: (prev[item.id] ?? 0) + 1,
                      }))
                    }
                  >
                    Add {cart[item.id] ? `(${cart[item.id]})` : ""}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {orderPlacedCode ? (
          <div className="mt-6 space-y-4">
            {lastOrderPayment ? (
              <ManualPaymentVerifySequence
                methodLabel={PAYMENT_METHOD_META[lastOrderPayment.method].label}
                totalLabel={lastOrderTotal}
                txRef={lastOrderPayment.ref || undefined}
                isKhata={lastOrderPayment.method === "KHATA"}
              />
            ) : null}
            <OrderPackingTruckSequence
              orderCode={orderPlacedCode}
              shopName="KKGS"
              totalLabel={lastOrderTotal}
              actionSlot={
                <Link
                  href={`/s/${slug}/track/${orderPlacedCode}`}
                  className="inline-flex items-center rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                >
                  Track Live Mohalla Delivery &rarr;
                </Link>
              }
            />
          </div>
        ) : null}
        {/* KKGS Newsletter & Alerts Signup */}
        <section className="mt-8 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-[var(--kkgs-pine)]">
                KKGS Alerts &amp; Newsletter
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                Get alerts for items left in cart, payment pending verification, order ready, &amp; live Rashan sales.
              </p>
            </div>
            <form
              className="flex flex-wrap items-center gap-2"
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch("/api/newsletter/subscribe", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ contact: newsletterContact }),
                });
                const json = (await res.json()) as { ok: boolean; error?: string };
                setNewsletterStatus(
                  json.ok
                    ? "Subscribed to KKGS cart, order & sale alerts!"
                    : json.error ?? "Failed to subscribe."
                );
                if (json.ok) setNewsletterContact("");
              }}
            >
              <input
                value={newsletterContact}
                onChange={(e) => setNewsletterContact(e.target.value)}
                placeholder="Email or WhatsApp (03xx...)"
                className="w-56 rounded-lg border border-[var(--line-strong)] bg-[var(--paper)] px-3 py-1.5 text-xs outline-none focus:border-[var(--kkgs-pine)]"
              />
              <Button size="sm" variant="primary" type="submit">
                Subscribe
              </Button>
            </form>
          </div>
          {newsletterStatus ? (
            <p className="mt-2 text-xs font-medium text-[var(--success)]">
              {newsletterStatus}
            </p>
          ) : null}
        </section>
      </main>

      {/* Sticky Cart Bar */}
      {cartCount > 0 ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line)] bg-[var(--surface)] px-4 py-3 shadow-[var(--shadow-lg)]">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <ShoppingCart className="h-4 w-4 text-[var(--kkgs-pine)]" />
              <span className="font-semibold">{cartCount} items</span>
              <span className="font-mono font-bold text-[var(--kkgs-pine)]">
                {formatPkr(paisa(couponEval.netTotalPaisa))}
              </span>
              {couponEval.ok && couponEval.discountPaisa > 0 ? (
                <span className="rounded bg-[var(--success-bg)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--success)]">
                  -{formatPkr(paisa(couponEval.discountPaisa))} ({appliedCouponCode})
                </span>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1">
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon (KKGS10)"
                  className="w-28 rounded-lg border border-[var(--line-strong)] bg-[var(--paper)] px-2 py-1.5 font-mono text-xs uppercase"
                />
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setAppliedCouponCode(couponInput.trim().toUpperCase())}
                >
                  Apply
                </Button>
              </div>
              <select
                aria-label="Payment method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethodType)}
                className="rounded-lg border border-[var(--line-strong)] bg-[var(--paper)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink)]"
              >
                {(Object.keys(PAYMENT_METHOD_META) as PaymentMethodType[]).map((method) => (
                  <option key={method} value={method}>
                    {PAYMENT_METHOD_META[method].label}
                  </option>
                ))}
              </select>
              {paymentMethod === "EASYPAISA" ||
              paymentMethod === "JAZZCASH" ||
              paymentMethod === "BANK_TRANSFER" ? (
                <input
                  value={manualTxRef}
                  onChange={(e) => setManualTxRef(e.target.value)}
                  placeholder="TID / Bank Ref (manual verify)"
                  className="w-44 rounded-lg border border-[var(--line-strong)] bg-[var(--paper)] px-2.5 py-1.5 font-mono text-xs"
                />
              ) : null}
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  try {
                    window.localStorage.setItem("dukaan.lastRashan", JSON.stringify(cart));
                  } catch {
                    // ignore storage errors
                  }
                  setLastOrderTotal(formatPkr(paisa(couponEval.netTotalPaisa)));
                  setLastOrderPayment({ method: paymentMethod, ref: manualTxRef.trim() });
                  setOrderPlacedCode(`TRK-${Date.now().toString().slice(-4)}`);
                  setCart({});
                  setManualTxRef("");
                  setAppliedCouponCode("");
                  setCouponInput("");
                }}
              >
                {paymentMethod === "COD"
                  ? "Place COD Order"
                  : paymentMethod === "PICKUP_IN_SHOP"
                  ? "Reserve Pickup Order"
                  : paymentMethod === "KHATA"
                  ? "Request Khata (Manual Partial)"
                  : "Submit for Manual Verify"}
              </Button>
            </div>
          </div>
          <p className="mx-auto mt-1 max-w-5xl text-[10px] text-[var(--ink-muted)]">
            {PAYMENT_METHOD_META[paymentMethod].description}
            {appliedCouponCode && !couponEval.ok && couponEval.reason
              ? ` · Coupon: ${couponEval.reason}`
              : ""}
          </p>
        </div>
      ) : null}

      {/* Storefront AI Helper Pill */}
      <button
        type="button"
        onClick={() => setAiOpen(true)}
        className="fixed bottom-20 end-4 z-30 inline-flex items-center gap-1.5 rounded-full border border-[var(--kkgs-pine)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--kkgs-pine)] shadow-[var(--shadow-md)] hover:-translate-y-0.5"
      >
        <Sparkles className="h-4 w-4" /> Ask Store Helper
      </button>

      <AiCopilotDrawer
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        surface="STOREFRONT_HELPER"
      />
    </div>
  );
}
