"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ShoppingCart, Sparkles, Store } from "lucide-react";
import {
  AnimatedMoney,
  Button,
  CartPopFeedback,
  ChaiCupDoodle,
  CopyAccountPill,
  CouponTicketPeel,
  EmptyStateDoodle,
  KkgsAnimatedLogo,
  LanguageSwitcher,
  LiveEventTopBanner,
  ManualPaymentVerifySequence,
  OrderCelebrationBurst,
  OrderPackingTruckSequence,
  PakistaniShopkeeperDoodle,
  ParchiSlipHighlight,
  RashanThailaMeter,
  ShopCnicCard,
  SkeletonStatRow,
  SkeletonTable,
  StatusPill,
  ThermalReceiptFeed,
  TimeOfDayGreeting,
} from "@dukaan/ui";
import { PAYMENT_METHOD_META, type PaymentMethodType } from "@dukaan/contracts";
import { formatPkr, paisa } from "@dukaan/domain";
import { SAMPLE_ITEMS } from "../lib/store/demoSeed";
import { applyCouponCode } from "../lib/coupons/coupons";
import { buildRashanBundle, parseParchiText } from "../lib/parchi/parser";
import { AiCopilotDrawer } from "../components/AiCopilotDrawer";
import { NotificationCenterBell } from "../components/NotificationCenterBell";

export default function HomeStorePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("ALL");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [parchiText, setParchiText] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>("COD");
  const [manualTxRef, setManualTxRef] = useState("");
  const [orderPlacedCode, setOrderPlacedCode] = useState<string | null>(null);
  const [lastOrderTotal, setLastOrderTotal] = useState("");
  const [lastPayment, setLastPayment] = useState<{
    method: PaymentMethodType;
    ref: string;
  } | null>(null);

  const [aiOpen, setAiOpen] = useState(false);
  const [roleView, setRoleView] = useState<"CUSTOMER" | "STAFF" | "ADMIN" | "OWNER">("CUSTOMER");
  const [viewLoading, setViewLoading] = useState(false);
  const [logoTaps, setLogoTaps] = useState(0);
  const [chaiBreak, setChaiBreak] = useState(false);
  const [cardTaps, setCardTaps] = useState(0);
  const [vipUnlocked, setVipUnlocked] = useState(false);

  const categories = useMemo(
    () => ["ALL", ...Array.from(new Set(SAMPLE_ITEMS.map((i) => i.category)))],
    []
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SAMPLE_ITEMS.filter((item) => {
      if (category !== "ALL" && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.nameUr.includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const parchiResult = parchiText.trim()
    ? parseParchiText(parchiText, SAMPLE_ITEMS)
    : null;
  const parchiHasSecret = /\b(chai|samosa|bismillah)\b/i.test(parchiText);

  const subtotalPaisa = Object.entries(cart).reduce((sum, [id, qty]) => {
    const item = SAMPLE_ITEMS.find((i) => i.id === id);
    return sum + (item ? Number(item.unitPricePaisa) * qty : 0);
  }, 0);

  const couponEval =
    appliedCoupon.trim().toUpperCase() === "CHAI100" && subtotalPaisa >= 10000
      ? { valid: true, discountPaisa: 10000 }
      : applyCouponCode(appliedCoupon, subtotalPaisa);
  const netTotalPaisa = Math.max(0, subtotalPaisa - couponEval.discountPaisa);
  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);

  const addItem = (id: string, qty = 1) =>
    setCart((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + qty }));

  const setQty = (id: string, qty: number) =>
    setCart((prev) => {
      const next = { ...prev };
      if (qty <= 0) delete next[id];
      else next[id] = qty;
      return next;
    });

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <LiveEventTopBanner />

      {/* Top Store & Portal Navigation */}
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const next = logoTaps + 1;
                setLogoTaps(next);
                if (next >= 7) {
                  setChaiBreak((b) => !b);
                  setLogoTaps(0);
                }
              }}
              title="Tap 7 times for a surprise"
              className="cursor-pointer"
            >
              <KkgsAnimatedLogo size="sm" />
            </button>
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-base font-black text-[var(--kkgs-pine)]">
                KKGS Portal · Online Karyana Store
              </h1>
              <p className="text-xs text-[var(--ink-secondary)]">
                Kamran Karyana General Store · Fresh Rashan, Parchi &amp; Khata
              </p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <Link href="/app" className="rounded-full border border-[var(--line)] px-3 py-1.5 hover:bg-[var(--muted-bg)]">
              Backoffice
            </Link>
            <Link href="/counter" className="rounded-full border border-[var(--line)] px-3 py-1.5 hover:bg-[var(--muted-bg)]">
              POS Counter
            </Link>
            <Link href="/app/khata" className="rounded-full border border-[var(--line)] px-3 py-1.5 hover:bg-[var(--muted-bg)]">
              Khata
            </Link>
            <Link href="/pack" className="rounded-full border border-[var(--line)] px-3 py-1.5 hover:bg-[var(--muted-bg)]">
              Pack
            </Link>
            <Link href="/rider" className="rounded-full border border-[var(--line)] px-3 py-1.5 hover:bg-[var(--muted-bg)]">
              Rider
            </Link>
            <NotificationCenterBell />
            <Button size="sm" variant="secondary" onClick={() => setAiOpen(true)}>
              <Sparkles className="mr-1 h-3.5 w-3.5" /> AI Copilot
            </Button>
            <LanguageSwitcher />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TimeOfDayGreeting />
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ["CUSTOMER", "Customer Store"],
                ["STAFF", "Staff"],
                ["ADMIN", "Admin / Manager"],
                ["OWNER", "Owner"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setRoleView(key);
                  setViewLoading(true);
                  setTimeout(() => setViewLoading(false), 220);
                }}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                  roleView === key
                    ? "bg-[var(--kkgs-pine)] text-white"
                    : "border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {viewLoading ? (
          <div className="space-y-4">
            <SkeletonStatRow />
            <SkeletonTable rows={4} />
          </div>
        ) : roleView === "STAFF" ? (
          <section className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-black">Counter POS</h2>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">Barcode scan, cash drawer &amp; 80mm thermal receipts.</p>
              <Link href="/counter" className="mt-4 inline-block"><Button size="sm">Open /counter</Button></Link>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-black">Packing Station</h2>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">Shelf-ordered pick lists &amp; bin assignment.</p>
              <Link href="/pack" className="mt-4 inline-block"><Button size="sm">Open /pack</Button></Link>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-black">Rider Dispatch</h2>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">One-handed COD collection &amp; delivery tracking.</p>
              <Link href="/rider" className="mt-4 inline-block"><Button size="sm">Open /rider</Button></Link>
            </div>
          </section>
        ) : roleView === "ADMIN" ? (
          <section className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-black">Manual Payment Verify</h2>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">Verify Easypaisa, JazzCash &amp; Bank TIDs manually.</p>
              <Link href="/app/orders" className="mt-4 inline-block"><Button size="sm">Open Orders</Button></Link>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-black">Inventory &amp; Low Stock</h2>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">Restock Brite Surf, Olper&apos;s Milk &amp; staples.</p>
              <Link href="/app/inventory" className="mt-4 inline-block"><Button size="sm">Open Inventory</Button></Link>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-black">Khata Partial Approvals</h2>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">Confirm manual partial payments &amp; send reminders.</p>
              <Link href="/app/khata" className="mt-4 inline-block"><Button size="sm">Open Khata</Button></Link>
            </div>
          </section>
        ) : roleView === "OWNER" ? (
          <section className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-black">Backoffice Command</h2>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">Executive KPIs, P&amp;L, and store health.</p>
              <Link href="/app" className="mt-4 inline-block"><Button size="sm">Open /app</Button></Link>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-black">Finance &amp; Reports</h2>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">Cash position, expenses &amp; channel breakdown.</p>
              <Link href="/app/finance" className="mt-4 inline-block"><Button size="sm">Open Finance</Button></Link>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-black">Staff &amp; Super Admin</h2>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">CNIC cards, RBAC &amp; shop settings.</p>
              <Link href="/app/staff" className="mt-4 inline-block"><Button size="sm">Open Staff</Button></Link>
            </div>
          </section>
        ) : (
        <>
        {chaiBreak ? (
          <ChaiCupDoodle label="Chai Break Easter Egg Unlocked! Apply code CHAI100 at checkout for Rs 100 OFF." />
        ) : null}

        {/* Hero: Member Card + Khata Snapshot + Shopkeeper Doodle */}
        <section className="grid gap-4 md:grid-cols-3">
          <div
            onClick={() => {
              const next = cardTaps + 1;
              setCardTaps(next);
              if (next >= 3) setVipUnlocked(true);
            }}
            className="cursor-pointer md:col-span-1"
          >
            <ShopCnicCard
              holderName="Haji Tariq Mehmood"
              role="CUSTOMER"
              shopName="KKGS Portal · Mohalla VIP"
              idNumber="KKGS-VIP-4821"
              subtitle="0301-4455667 · CNIC ****-4821"
            />
            {vipUnlocked ? (
              <p className="mt-2 rounded-lg bg-[#FDF6E7] px-3 py-1 text-xs font-bold text-[#7A5B12]">
                Mohalla VIP Unlocked · Free Dhaniya &amp; Mirchi on Rashan!
              </p>
            ) : (
              <p className="mt-1 text-[11px] text-[var(--ink-muted)]">
                Tip: Tap your card 3x for a Mohalla VIP surprise
              </p>
            )}
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  Your Khata Mirror
                </span>
                <StatusPill tone="amber" label="Hisaab Live" />
              </div>
              <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-black text-[var(--kkgs-pine)]">
                <AnimatedMoney paisa={450000} />
              </p>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                Credit limit Rs 15,000 · Last partial payment verified manually.
              </p>
            </div>
            <div className="mt-4 flex gap-2">
              <Link href="/app/khata" className="w-full">
                <Button size="sm" variant="secondary" className="w-full">
                  Open Khata Ledger
                </Button>
              </Link>
              <Link href="/me" className="w-full">
                <Button size="sm" variant="ghost" className="w-full">
                  My Portal
                </Button>
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--emerald)]">
                Mohalla Express
              </span>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-lg font-black text-[var(--ink)]">
                Monthly Rashan Pack
              </h2>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                1-tap staples bundle: Atta, Basmati Rice, Sugar, Oil &amp; Tea.
              </p>
              <RashanThailaMeter filledCount={cartCount} targetCount={5} />
              <Button
                size="sm"
                className="mt-3"
                onClick={() => {
                  const bundle = buildRashanBundle(500000, SAMPLE_ITEMS);
                  for (const line of bundle.items) addItem(line.item.id, line.qty);
                }}
              >
                Add Starter Rashan Pack
              </Button>
            </div>
            <PakistaniShopkeeperDoodle status="VALID" />
          </div>
        </section>

        {/* Parchi Quick-Order */}
        <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-base font-black">
                Parchi Quick-Order
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                Paste your grocery list (try typing &ldquo;atta, chawal&rdquo; or secret word &ldquo;chai&rdquo;)
              </p>
            </div>
            <CartPopFeedback count={cartCount}>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--kkgs-pine)] px-3 py-1 text-xs font-bold text-white">
                <ShoppingCart className="h-3.5 w-3.5" /> Cart: {cartCount}
              </span>
            </CartPopFeedback>
          </div>
          <textarea
            value={parchiText}
            onChange={(e) => setParchiText(e.target.value)}
            placeholder="e.g. atta, chawal, sugar, chai"
            rows={2}
            className="mt-3 w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3 py-2 text-sm outline-none focus:border-[var(--kkgs-pine)]"
          />
          {parchiHasSecret ? (
            <div className="mt-3">
              <ChaiCupDoodle label="Easter Egg: Garam Chai & Samosa salam from Kamran Bhai!" />
            </div>
          ) : null}
          {parchiResult ? (
            <ParchiSlipHighlight className="mt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--kkgs-pine)]">
                  Matched ({parchiResult.matched.length}) · Remaining ({parchiResult.unmatched.length})
                </span>
                {parchiResult.matched.length > 0 ? (
                  <Button
                    size="sm"
                    onClick={() => {
                      for (const m of parchiResult.matched) addItem(m.item.id, m.qty);
                    }}
                  >
                    Add Matched to Cart
                  </Button>
                ) : null}
              </div>
            </ParchiSlipHighlight>
          ) : null}
        </section>

        {/* Store Catalog + Checkout Grid */}
        <section className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                      category === cat
                        ? "bg-[var(--kkgs-pine)] text-white"
                        : "border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search items..."
                className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-sm outline-none focus:border-[var(--kkgs-pine)]"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {filteredItems.map((item) => {
                const qty = cart[item.id] ?? 0;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 transition hover:border-[var(--kkgs-pine)]"
                  >
                    <div>
                      <p className="text-sm font-bold text-[var(--ink)]">{item.name}</p>
                      <p className="text-xs text-[var(--ink-secondary)]">
                        {item.nameUr} · {formatPkr(paisa(item.unitPricePaisa))} / {item.baseUnit}
                      </p>
                      <span className="mt-1 inline-block text-[10px] font-bold uppercase text-[var(--ink-muted)]">
                        {item.category}
                      </span>
                    </div>
                    {qty > 0 ? (
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="secondary" onClick={() => setQty(item.id, qty - 1)}>
                          −
                        </Button>
                        <span className="text-sm font-black">{qty}</span>
                        <Button size="sm" onClick={() => addItem(item.id, 1)}>
                          +
                        </Button>
                      </div>
                    ) : (
                      <Button size="sm" onClick={() => addItem(item.id, 1)}>
                        Add
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cart & Checkout */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
              <h2 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-base font-black">
                <Store className="h-4 w-4 text-[var(--kkgs-pine)]" /> Your Cart
              </h2>

              {cartCount === 0 ? (
                <div className="mt-4">
                  <EmptyStateDoodle
                    kind="empty-thaila"
                    title="Your Thaila is Empty"
                    subtitle="Tap Add on any karyana item or use the Starter Rashan Pack."
                  />
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {Object.entries(cart).map(([id, qty]) => {
                    const item = SAMPLE_ITEMS.find((i) => i.id === id);
                    if (!item) return null;
                    return (
                      <div key={id} className="flex items-center justify-between text-xs">
                        <span>
                          {qty}x {item.name}
                        </span>
                        <span className="font-bold">
                          {formatPkr(paisa(Number(item.unitPricePaisa) * qty))}
                        </span>
                      </div>
                    );
                  })}

                  <div className="flex gap-2 pt-2">
                    <input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon (KKGS10 or CHAI100)"
                      className="flex-1 rounded-xl border border-[var(--line)] bg-[var(--paper)] px-2.5 py-1.5 text-xs"
                    />
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setAppliedCoupon(couponInput)}
                    >
                      Apply
                    </Button>
                  </div>

                  {couponEval.discountPaisa > 0 ? (
                    <CouponTicketPeel
                      code={appliedCoupon}
                      discountLabel={`−${formatPkr(paisa(couponEval.discountPaisa))}`}
                    />
                  ) : null}

                  <div className="border-t border-[var(--line)] pt-2">
                    <div className="flex items-center justify-between text-sm font-black">
                      <span>Net Total</span>
                      <span>{formatPkr(paisa(netTotalPaisa))}</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    {(Object.keys(PAYMENT_METHOD_META) as PaymentMethodType[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPaymentMethod(m)}
                        className={`w-full rounded-xl border px-3 py-2 text-left text-xs font-bold ${
                          paymentMethod === m
                            ? "border-[var(--kkgs-pine)] bg-[var(--kkgs-pine)] text-white"
                            : "border-[var(--line)] bg-[var(--paper)] text-[var(--ink)]"
                        }`}
                      >
                        {PAYMENT_METHOD_META[m].label}
                      </button>
                    ))}
                  </div>

                  {(paymentMethod === "EASYPAISA" ||
                    paymentMethod === "JAZZCASH" ||
                    paymentMethod === "BANK_TRANSFER") && (
                    <div className="space-y-2">
                      <CopyAccountPill
                        label={paymentMethod === "BANK_TRANSFER" ? "IBAN" : paymentMethod}
                        value={
                          paymentMethod === "EASYPAISA"
                            ? "0345-8421900"
                            : paymentMethod === "JAZZCASH"
                            ? "0300-8421900"
                            : "PK36MEZN0002110104829101"
                        }
                      />
                      <input
                        value={manualTxRef}
                        onChange={(e) => setManualTxRef(e.target.value)}
                        placeholder="Enter TID / Bank Ref"
                        className="w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3 py-2 text-xs"
                      />
                    </div>
                  )}

                  <Button
                    className="w-full"
                    onClick={() => {
                      const code = `TRK-${Math.floor(1000 + Math.random() * 9000)}`;
                      setOrderPlacedCode(code);
                      setLastOrderTotal(formatPkr(paisa(netTotalPaisa)));
                      setLastPayment({ method: paymentMethod, ref: manualTxRef });
                      setCart({});
                      setManualTxRef("");
                    }}
                  >
                    Place Order · {formatPkr(paisa(netTotalPaisa))}
                  </Button>
                </div>
              )}
            </div>

            {orderPlacedCode ? (
              <ThermalReceiptFeed>
                <div className="space-y-3">
                  <OrderCelebrationBurst code={orderPlacedCode} />
                  {lastPayment ? (
                    <ManualPaymentVerifySequence
                      methodLabel={PAYMENT_METHOD_META[lastPayment.method].label}
                      totalLabel={lastOrderTotal}
                      txRef={lastPayment.ref || undefined}
                      isKhata={lastPayment.method === "KHATA"}
                    />
                  ) : null}
                  <OrderPackingTruckSequence
                    orderCode={orderPlacedCode}
                    totalLabel={lastOrderTotal}
                  />
                </div>
              </ThermalReceiptFeed>
            ) : null}
          </aside>
        </section>
        </>
        )}
      </main>

      <AiCopilotDrawer open={aiOpen} onClose={() => setAiOpen(false)} />
    </div>
  );
}
