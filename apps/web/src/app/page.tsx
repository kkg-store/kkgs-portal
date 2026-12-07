"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ShoppingCart, Sparkles, Store, X } from "lucide-react";
import {
  Button,
  CartPopFeedback,
  ChaiCupDoodle,
  ChaiInkBloomBadge,
  CopyAccountPill,
  CouponTicketPeel,
  EmptyStateDoodle,
  KkgsAnimatedLogo,
  LanguageSwitcher,
  LiveEventTopBanner,
  LivingShelfProductCard,
  MagneticTarazuCartBeam,
  ManualPaymentVerifySequence,
  OrderCelebrationBurst,
  OrderPackingTruckSequence,
  ParchiNibBadge,
  ParchiSlipHighlight,
  RashanThailaMeter,
  RupeeCoin3DFlip,
  SkeletonStatRow,
  SkeletonTable,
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

function getProductImg(id: string, name: string): string {
  const key = `${id} ${name}`.toLowerCase();
  if (key.includes("rice")) return "/products/rice.png";
  if (key.includes("sugar")) return "/products/sugar.png";
  if (key.includes("oil")) return "/products/oil.png";
  if (key.includes("atta")) return "/products/atta.png";
  if (key.includes("tea")) return "/products/tea.png";
  if (key.includes("soap")) return "/products/soap.png";
  if (key.includes("surf") || key.includes("brite")) return "/products/surf.png";
  if (key.includes("daal") || key.includes("dal")) return "/products/dal.png";
  if (key.includes("milk") || key.includes("olper")) return "/products/milk.png";
  if (key.includes("ghee") || key.includes("dalda")) return "/products/ghee.png";
  return "/products/default.png";
}

export default function HomeStorePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("ALL");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [parchiText, setParchiText] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>("COD");
  const [manualTxRef, setManualTxRef] = useState("");
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);
  const [receiptProvider, setReceiptProvider] = useState<string | null>(null);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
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
  const [vipUnlocked, setVipUnlocked] = useState(false);
  const [cardTaps, setCardTaps] = useState(0);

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

      {/* Sticky Grocery E-Commerce Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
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
                KKGS Bazaar
              </h1>
              <p className="text-[11px] text-[var(--ink-secondary)]">
                Kamran Karyana · 30-Min Delivery
              </p>
            </div>
          </div>

          {/* Central Grocery Search Bar */}
          <div className="relative flex-1 min-w-[220px] max-w-xl">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Atta, Basmati Rice, Oil, Tapal Tea, Surf..."
              className="w-full rounded-full border border-[var(--line)] bg-[var(--paper)] py-2 pl-9 pr-4 text-sm outline-none focus:border-[var(--kkgs-pine)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = cardTaps + 1;
                setCardTaps(next);
                if (next >= 3) setVipUnlocked(true);
              }}
              className="rounded-full border border-[var(--line)] bg-[var(--muted-bg)] px-3 py-1.5 text-xs font-bold text-[var(--kkgs-pine)]"
              title="Tap 3x for VIP surprise"
            >
              Khata: Rs 4,500
            </button>
            <NotificationCenterBell />
            <Button size="sm" variant="secondary" onClick={() => setAiOpen(true)}>
              <Sparkles className="mr-1 h-3.5 w-3.5" /> AI
            </Button>
            <LanguageSwitcher />
            <CartPopFeedback count={cartCount}>
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#CB4B16] px-4 py-2 text-xs font-black text-white shadow-sm transition hover:bg-[#B03E0E]"
              >
                <MagneticTarazuCartBeam count={cartCount} />
                <ShoppingCart className="h-3.5 w-3.5" />
                <span>Cart ({cartCount})</span>
              </button>
            </CartPopFeedback>
          </div>
        </div>

        {/* Role & Portal Quick Strip */}
        <div className="border-t border-[var(--line)] bg-[var(--paper)] px-4 py-1.5">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs">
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
                    setTimeout(() => setViewLoading(false), 200);
                  }}
                  className={`rounded-full px-3 py-1 font-bold transition ${
                    roleView === key
                      ? "bg-[var(--kkgs-pine)] text-white"
                      : "text-[var(--ink-secondary)] hover:bg-[var(--muted-bg)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3 font-bold text-[var(--ink-secondary)]">
              <Link href="/app" className="hover:text-[var(--kkgs-pine)]">Backoffice</Link>
              <Link href="/counter" className="hover:text-[var(--kkgs-pine)]">POS</Link>
              <Link href="/app/khata" className="hover:text-[var(--kkgs-pine)]">Khata</Link>
              <Link href="/pack" className="hover:text-[var(--kkgs-pine)]">Pack</Link>
              <Link href="/rider" className="hover:text-[var(--kkgs-pine)]">Rider</Link>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TimeOfDayGreeting />
          {vipUnlocked ? (
            <span className="rounded-full bg-[#FDF6E7] px-3 py-1 text-xs font-bold text-[#7A5B12]">
              Mohalla VIP Unlocked · Free Dhaniya &amp; Mirchi on Rashan!
            </span>
          ) : null}
        </div>

        {chaiBreak ? (
          <ChaiCupDoodle label="Chai Break Easter Egg Unlocked! Apply code CHAI100 in Cart for Rs 100 OFF." />
        ) : null}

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
            {/* Daraz / MyCart Style Hero Banner + Parchi Quick-Order */}
            <section className="grid gap-4 lg:grid-cols-3">
              <div className="flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-[#27272A] p-6 text-white lg:col-span-2">
                <div>
                  <span className="inline-block rounded-full bg-[#CB4B16] px-3 py-1 text-[11px] font-black uppercase tracking-wider">
                    Today&apos;s Flash Deals · Code KKGS10
                  </span>
                  <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-black sm:text-3xl">
                    Fresh Karyana &amp; Monthly Rashan at Bazaar Rates
                  </h2>
                  <p className="mt-1 text-xs text-zinc-300">
                    Atta, Basmati Rice, Cooking Oil, Sugar, Tea &amp; Dairy delivered to your doorstep.
                  </p>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Button
                    size="sm"
                    onClick={() => {
                      const bundle = buildRashanBundle(500000, SAMPLE_ITEMS);
                      for (const line of bundle.items) addItem(line.item.id, line.qty);
                      setCartOpen(true);
                    }}
                  >
                    + Add Starter Rashan Pack (Rs 3,660)
                  </Button>
                  <div className="min-w-[180px] flex-1">
                    <RashanThailaMeter filledCount={cartCount} targetCount={5} />
                  </div>
                </div>
              </div>

              {/* Compact Parchi Notepad */}
              <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-[family-name:var(--font-display)] text-sm font-black">
                    Parchi Quick-Order
                  </h3>
                  <ParchiNibBadge active={Boolean(parchiText.trim())} />
                </div>
                <textarea
                  value={parchiText}
                  onChange={(e) => setParchiText(e.target.value)}
                  placeholder="Type list: atta, chawal, sugar, chai"
                  rows={2}
                  className="mt-2 w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3 py-2 text-xs outline-none focus:border-[var(--kkgs-pine)]"
                />
                {parchiHasSecret ? (
                  <div className="mt-2">
                    <ChaiCupDoodle label="Secret Parchi Treat: Garam Chai & Samosa!" />
                  </div>
                ) : null}
                {parchiResult ? (
                  <ParchiSlipHighlight className="mt-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[var(--kkgs-pine)]">
                        Matched {parchiResult.matched.length} items
                      </span>
                      {parchiResult.matched.length > 0 ? (
                        <Button
                          size="sm"
                          onClick={() => {
                            for (const m of parchiResult.matched) addItem(m.item.id, m.qty);
                            setCartOpen(true);
                          }}
                        >
                          Add to Cart
                        </Button>
                      ) : null}
                    </div>
                  </ParchiSlipHighlight>
                ) : null}
              </div>
            </section>

            {/* Category Tabs */}
            <section className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    category === cat
                      ? "bg-[var(--kkgs-pine)] text-white"
                      : "border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--kkgs-pine)]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </section>

            {/* Grocery Product Grid with Pictures */}
            <section className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {filteredItems.map((item) => {
                const qty = cart[item.id] ?? 0;
                const imgSrc = getProductImg(item.id, item.name);
                return (
                  <LivingShelfProductCard key={item.id} className="flex flex-col justify-between p-4">
                    <div>
                      <div className="relative mb-3 flex h-36 items-center justify-center overflow-hidden rounded-xl bg-[var(--paper)]">
                        <img
                          src={imgSrc}
                          alt={item.name}
                          className="h-32 w-32 object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                        {item.isFavorite ? (
                          <div className="absolute left-2 top-2">
                            <ChaiInkBloomBadge label="BEST SELLER" />
                          </div>
                        ) : null}
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                        {item.category} · {item.baseUnit}
                      </span>
                      <h3 className="mt-0.5 text-sm font-extrabold text-[var(--ink)]">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[var(--ink-secondary)]">{item.nameUr}</p>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--line)] pt-3">
                      <span className="font-[family-name:var(--font-display)] text-base font-black text-[var(--kkgs-pine)]">
                        {formatPkr(paisa(item.unitPricePaisa))}
                      </span>
                      {qty > 0 ? (
                        <div className="flex items-center gap-1.5">
                          <Button size="sm" variant="secondary" onClick={() => setQty(item.id, qty - 1)}>
                            −
                          </Button>
                          <span className="min-w-[20px] text-center text-xs font-black">{qty}</span>
                          <Button size="sm" onClick={() => addItem(item.id, 1)}>
                            +
                          </Button>
                        </div>
                      ) : (
                        <Button size="sm" onClick={() => addItem(item.id, 1)}>
                          Add to Cart
                        </Button>
                      )}
                    </div>
                  </LivingShelfProductCard>
                );
              })}
            </section>
          </>
        )}
      </main>

      {/* Slide-Over Cart & Checkout Drawer */}
      {cartOpen ? (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
          <div className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto bg-[var(--surface)] p-5 shadow-2xl">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
                <h2 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-lg font-black">
                  <Store className="h-5 w-5 text-[var(--kkgs-pine)]" /> Your Grocery Cart ({cartCount})
                </h2>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="rounded-full p-1.5 hover:bg-[var(--muted-bg)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {cartCount === 0 && !orderPlacedCode ? (
                <EmptyStateDoodle
                  kind="empty-thaila"
                  title="Your Thaila is Empty"
                  subtitle="Add grocery items from the shelf or paste your Parchi."
                />
              ) : null}

              {cartCount > 0 ? (
                <div className="space-y-3">
                  {Object.entries(cart).map(([id, qty]) => {
                    const item = SAMPLE_ITEMS.find((i) => i.id === id);
                    if (!item) return null;
                    return (
                      <div key={id} className="flex items-center justify-between gap-2 border-b border-[var(--line)] pb-2 text-xs">
                        <div className="flex items-center gap-2">
                          <img
                            src={getProductImg(item.id, item.name)}
                            alt={item.name}
                            className="h-10 w-10 rounded-lg object-contain bg-[var(--paper)]"
                          />
                          <div>
                            <p className="font-bold">{item.name}</p>
                            <p className="text-[var(--ink-muted)]">
                              {qty} x {formatPkr(paisa(item.unitPricePaisa))}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="secondary" onClick={() => setQty(id, qty - 1)}>−</Button>
                          <Button size="sm" onClick={() => addItem(id, 1)}>+</Button>
                        </div>
                      </div>
                    );
                  })}

                  <div className="flex gap-2 pt-1">
                    <input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon (KKGS10 or CHAI100)"
                      className="flex-1 rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3 py-2 text-xs"
                    />
                    <Button size="sm" variant="secondary" onClick={() => setAppliedCoupon(couponInput)}>
                      Apply
                    </Button>
                  </div>

                  {couponEval.discountPaisa > 0 ? (
                    <div className="flex items-center gap-2">
                      <RupeeCoin3DFlip />
                      <div className="flex-1">
                        <CouponTicketPeel
                          code={appliedCoupon}
                          discountLabel={`−${formatPkr(paisa(couponEval.discountPaisa))}`}
                        />
                      </div>
                    </div>
                  ) : null}

                  <div className="flex items-center justify-between pt-2 text-base font-black">
                    <span>Net Total</span>
                    <span>{formatPkr(paisa(netTotalPaisa))}</span>
                  </div>

                  <div className="space-y-1.5">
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
                    <div className="space-y-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] p-3">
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
                        placeholder="Enter TID / Bank Ref (Required)"
                        className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs"
                      />
                      <div className="space-y-1">
                        <label className="block text-[11px] font-bold text-[var(--ink-secondary)]">
                          Upload Payment Receipt Screenshot (Required for Manual Verify)
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            setUploadingReceipt(true);
                            const reader = new FileReader();
                            reader.onload = async () => {
                              const dataBase64 = String(reader.result || "");
                              const res = await fetch("/api/uploads/receipt", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  fileName: file.name,
                                  mimeType: file.type,
                                  dataBase64,
                                }),
                              });
                              const json = (await res.json()) as {
                                ok: boolean;
                                data?: { url: string; provider: string };
                              };
                              if (json.ok && json.data) {
                                setReceiptUrl(json.data.url);
                                setReceiptProvider(json.data.provider);
                              }
                              setUploadingReceipt(false);
                            };
                            reader.readAsDataURL(file);
                          }}
                          className="w-full text-xs"
                        />
                        {uploadingReceipt ? (
                          <p className="text-[11px] text-[var(--ink-muted)]">Uploading receipt...</p>
                        ) : receiptUrl ? (
                          <p className="text-[11px] font-bold text-[var(--success)]">
                            Receipt uploaded ({receiptProvider}) · Pending Manual Verification ✓
                          </p>
                        ) : null}
                      </div>
                    </div>
                  )}

                  {(() => {
                    const needsManualReceipt =
                      paymentMethod === "EASYPAISA" ||
                      paymentMethod === "JAZZCASH" ||
                      paymentMethod === "BANK_TRANSFER";
                    const canSubmit =
                      !needsManualReceipt ||
                      (Boolean(manualTxRef.trim()) && Boolean(receiptUrl));
                    return (
                      <Button
                        className="w-full"
                        disabled={!canSubmit || uploadingReceipt}
                        onClick={() => {
                          if (!canSubmit) return;
                          const code = `TRK-${Math.floor(1000 + Math.random() * 9000)}`;
                          setOrderPlacedCode(code);
                          setLastOrderTotal(formatPkr(paisa(netTotalPaisa)));
                          setLastPayment({ method: paymentMethod, ref: manualTxRef });
                          setCart({});
                          setManualTxRef("");
                          setReceiptUrl(null);
                          setReceiptProvider(null);
                        }}
                      >
                        {needsManualReceipt && !canSubmit
                          ? "Enter TID & Upload Receipt First"
                          : `Place Order · ${formatPkr(paisa(netTotalPaisa))}`}
                      </Button>
                    );
                  })()}
                </div>
              ) : null}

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
            </div>
          </div>
        </div>
      ) : null}

      <AiCopilotDrawer open={aiOpen} onClose={() => setAiOpen(false)} />
    </div>
  );
}
