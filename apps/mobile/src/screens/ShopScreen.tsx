import React, { useMemo, useState } from "react";
import { Pressable, Text, TextInput, Vibration, View } from "react-native";
import { PAYMENT_METHOD_META, type PaymentMethodType } from "@dukaan/contracts";
import { formatPkr, paisa } from "@dukaan/domain";
import {
  NativeChaiDoodle,
  NativeCopyPill,
  NativeCouponTicketPeel,
  NativeManualPaymentSequence,
  NativeMemberCard,
  NativeOrderCelebration,
  NativeOrderTruckSequence,
  NativeParchiSlip,
  NativeProductThumb,
  NativeRashanThailaMeter,
  NativeRupeeCoin3DFlip,
  NativeTimeGreeting,
} from "../components/MobileAnimations";
import { PAYMENT_METHODS } from "../data/catalog";
import { usePortal } from "../services/store";
import { s } from "../styles/shared";
import { KKGS_THEME } from "../theme";
import type { PortalOrder } from "../types/portal";

export function ShopScreen() {
  const {
    catalog,
    cart,
    addToCart,
    setCartQty,
    placeOrder,
    orders,
    khataParties,
    userName,
    userPhone,
    role,
    setSection,
    settings,
    newsletterSubscribe,
    setReceiptOrder,
    setTrackingOrder,
  } = usePortal();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [parchiText, setParchiText] = useState("");
  const [parchiTab, setParchiTab] = useState<"MATCHED" | "REMAINING">("MATCHED");

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [address, setAddress] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>("COD");
  const [manualTxRef, setManualTxRef] = useState("");
  const [receiptAttached, setReceiptAttached] = useState("");
  const [lastOrder, setLastOrder] = useState<PortalOrder | null>(null);

  const [trackCode, setTrackCode] = useState("");
  const [newsletterContact, setNewsletterContact] = useState("");
  const [newsletterDone, setNewsletterDone] = useState(false);

  const categories = useMemo(
    () => ["ALL", ...Array.from(new Set(catalog.map((i) => i.category)))],
    [catalog]
  );

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalog.filter((item) => {
      if (category !== "ALL" && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.nameUr.includes(q) ||
        item.sku.toLowerCase().includes(q)
      );
    });
  }, [catalog, category, search]);

  const parchi = useMemo(() => {
    if (!parchiText.trim()) return null;
    const lines = parchiText
      .split(/[\n,;]+/)
      .map((l) => l.trim())
      .filter(Boolean);
    const matched: Array<{ id: string; name: string; unitPricePaisa: number; qty: number }> = [];
    const remaining: string[] = [];

    for (const line of lines) {
      const lower = line.toLowerCase();
      const found = catalog.find(
        (i) =>
          lower.includes(i.id) ||
          lower.includes(i.name.toLowerCase().split(" ")[0] ?? "") ||
          (lower.includes("chawal") && i.id === "rice") ||
          (lower.includes("cheeni") && i.id === "sugar") ||
          (lower.includes("patti") && i.id === "tea")
      );
      if (found) {
        matched.push({
          id: found.id,
          name: found.name,
          unitPricePaisa: found.unitPricePaisa,
          qty: 1,
        });
      } else {
        remaining.push(line);
      }
    }
    return { matched, remaining };
  }, [catalog, parchiText]);

  const totalKhataPaisa = khataParties.reduce((sum, p) => sum + p.balancePaisa, 0);
  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const parchiHasSecret = /\b(chai|samosa|bismillah)\b/i.test(parchiText);

  const subtotalPaisa = Object.entries(cart).reduce((sum, [id, qty]) => {
    const item = catalog.find((i) => i.id === id);
    return sum + (item ? item.unitPricePaisa * qty : 0);
  }, 0);
  const upperCoupon = couponCode.trim().toUpperCase();
  const discountPaisa =
    upperCoupon === "CHAI100" && subtotalPaisa >= 10000
      ? 10000
      : upperCoupon === "KKGS10" && subtotalPaisa >= 50000
      ? Math.min(50000, Math.round(subtotalPaisa * 0.1))
      : 0;
  const netTotalPaisa = subtotalPaisa - discountPaisa;

  const isUr = settings.language === "ur";

  return (
    <View style={s.stack}>
      <NativeTimeGreeting />

      {/* Member Loyalty & Khata Card */}
      <NativeMemberCard
        name={userName}
        role={role}
        phone={userPhone}
        khataLabel={formatPkr(paisa(totalKhataPaisa))}
        onOpenKhata={() => setSection("KHATA")}
      />

      {/* Quick Khata & Active Orders Strip */}
      <View style={s.rowGap}>
        <Pressable
          style={[s.card, { flex: 1 }]}
          onPress={() => setSection("KHATA")}
        >
          <Text style={s.muted}>Khata Ledger</Text>
          <Text style={s.itemTitle}>{formatPkr(paisa(totalKhataPaisa))}</Text>
          <Text style={s.successText}>Tap to view →</Text>
        </Pressable>
        <Pressable
          style={[s.card, { flex: 1 }]}
          onPress={() => {
            if (orders[0]) setTrackingOrder(orders[0]);
          }}
        >
          <Text style={s.muted}>Active Orders</Text>
          <Text style={s.itemTitle}>{orders.length} Orders</Text>
          <Text style={s.successText}>Track latest →</Text>
        </Pressable>
      </View>
      {/* Monthly Rashan Pack */}
      <View style={s.card}>
        <Text style={s.cardTitle}>
          {isUr ? "ماہانہ راشن پیک" : "Monthly Rashan Pack"}
        </Text>
        <Text style={s.itemSub}>
          1-tap staples bundle (Atta 10kg, Rice 2kg, Sugar 2kg, Oil 1L, Tea 450g)
        </Text>
        <NativeRashanThailaMeter filledCount={cartCount} targetCount={5} />
        <Pressable
          style={[s.primaryBtn, { marginTop: 10 }]}
          onPress={() => {
            addToCart("atta", 1);
            addToCart("rice", 2);
            addToCart("sugar", 2);
            addToCart("oil", 1);
            addToCart("tea", 1);
          }}
        >
          <Text style={s.primaryBtnText}>Add Rs 3,660 Starter Rashan Pack</Text>
        </Pressable>
      </View>

      {/* Parchi Quick-Order */}
      <View style={s.card}>
        <Text style={s.cardTitle}>
          {isUr ? "پرچی آرڈر اور متبادل" : "Parchi Quick-Order & Alternatives"}
        </Text>
        <TextInput
          value={parchiText}
          onChangeText={setParchiText}
          placeholder="e.g. atta, chawal, lifebuoy soap, lemon max bar"
          placeholderTextColor={KKGS_THEME.inkMuted}
          multiline
          style={[s.input, { minHeight: 54 }]}
        />
        {parchiHasSecret ? (
          <View style={{ marginTop: 8 }}>
            <NativeChaiDoodle label="Easter Egg: Garam Chai & Samosa salam from Kamran Bhai!" />
          </View>
        ) : null}
        {parchi ? (
          <NativeParchiSlip>
            <View style={s.rowGap}>
              <Pressable
                onPress={() => setParchiTab("MATCHED")}
                style={[s.pillBtn, parchiTab === "MATCHED" && s.pillBtnActive]}
              >
                <Text style={[s.pillText, parchiTab === "MATCHED" && s.pillTextActive]}>
                  Matched ({parchi.matched.length})
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setParchiTab("REMAINING")}
                style={[s.pillBtn, parchiTab === "REMAINING" && s.pillBtnWarn]}
              >
                <Text style={s.pillText}>
                  Remaining ({parchi.remaining.length})
                </Text>
              </Pressable>
            </View>
            {parchiTab === "MATCHED" ? (
              <View style={{ marginTop: 8, gap: 6 }}>
                {parchi.matched.map((m) => (
                  <Text key={m.id} style={s.itemSub}>
                    • {m.name} ({formatPkr(paisa(m.unitPricePaisa))})
                  </Text>
                ))}
                {parchi.matched.length > 0 ? (
                  <Pressable
                    style={s.primaryBtn}
                    onPress={() => {
                      for (const m of parchi.matched) addToCart(m.id, m.qty);
                    }}
                  >
                    <Text style={s.primaryBtnText}>Add Matched to Cart</Text>
                  </Pressable>
                ) : null}
              </View>
            ) : (
              <View style={{ marginTop: 8, gap: 8 }}>
                {parchi.remaining.map((missing) => (
                  <View key={missing} style={s.warnBox}>
                    <Text style={s.itemTitle}>{missing} (Not in stock)</Text>
                    <Text style={s.itemSub}>Alternatives (tap to add):</Text>
                    <View style={[s.wrapRow, { marginTop: 6 }]}>
                      {catalog.slice(5, 8).map((alt) => (
                        <Pressable
                          key={alt.id}
                          style={s.pillBtn}
                          onPress={() => addToCart(alt.id, 1)}
                        >
                          <Text style={s.pillText}>
                            + {alt.name} ({formatPkr(paisa(alt.unitPricePaisa))})
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                ))}
              </View>
            )}
          </NativeParchiSlip>
        ) : null}
      </View>

      {/* Storefront Catalog */}
      <View style={s.card}>
        <Text style={s.cardTitle}>
          {isUr ? "دکان کی اشیاء" : "Storefront Catalog"}
        </Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search item, Urdu name, or SKU..."
          placeholderTextColor={KKGS_THEME.inkMuted}
          style={[s.input, { marginTop: 4, marginBottom: 8 }]}
        />
        <View style={[s.wrapRow, { marginBottom: 8 }]}>
          {categories.map((cat) => (
            <Pressable
              key={cat}
              onPress={() => setCategory(cat)}
              style={[s.pillBtn, category === cat && s.pillBtnActive]}
            >
              <Text style={[s.pillText, category === cat && s.pillTextActive]}>
                {cat}
              </Text>
            </Pressable>
          ))}
        </View>

        {filteredCatalog.map((item) => {
          const qty = cart[item.id] ?? 0;
          return (
            <View key={item.id} style={s.listRow}>
              <NativeProductThumb id={item.id} unit={item.unit} />
              <View style={{ flex: 1 }}>
                <View style={s.rowGap}>
                  <Text style={s.itemTitle}>{item.name}</Text>
                  {item.isFeatured ? (
                    <View style={s.badge}>
                      <Text style={s.badgeText}>BEST SELLER</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={s.itemSub}>
                  {item.nameUr} · {formatPkr(paisa(item.unitPricePaisa))} / {item.unit}
                </Text>
                <Text style={s.muted}>
                  SKU: {item.sku} · Stock: {item.stockQty} {item.unit}
                </Text>
              </View>
              {qty > 0 ? (
                <View style={s.rowGap}>
                  <Pressable
                    style={s.pillBtn}
                    onPress={() => setCartQty(item.id, qty - 1)}
                  >
                    <Text style={s.pillText}>−</Text>
                  </Pressable>
                  <Text style={s.itemTitle}>{qty}</Text>
                  <Pressable
                    style={s.pillBtnActive}
                    onPress={() => addToCart(item.id, 1)}
                  >
                    <Text style={s.pillTextActive}>+</Text>
                  </Pressable>
                </View>
              ) : (
                <Pressable
                  style={s.pillBtnActive}
                  onPress={() => addToCart(item.id, 1)}
                >
                  <Text style={s.pillTextActive}>Add</Text>
                </Pressable>
              )}
            </View>
          );
        })}
      </View>

      {/* Checkout */}
      {subtotalPaisa > 0 ? (
        <View style={s.card}>
          <Text style={s.cardTitle}>
            Checkout · {formatPkr(paisa(netTotalPaisa))}
          </Text>
          {discountPaisa > 0 ? (
            <View style={[s.rowGap, { marginTop: 6 }]}>
              <NativeRupeeCoin3DFlip />
              <View style={{ flex: 1 }}>
                <NativeCouponTicketPeel
                  code={upperCoupon}
                  discountLabel={`−${formatPkr(paisa(discountPaisa))}`}
                />
              </View>
            </View>
          ) : null}
          <View style={[s.stack, { marginTop: 8 }]}>
            <TextInput
              value={customerName}
              onChangeText={setCustomerName}
              placeholder="Customer Name"
              placeholderTextColor={KKGS_THEME.inkMuted}
              style={s.input}
            />
            <TextInput
              value={customerPhone}
              onChangeText={setCustomerPhone}
              placeholder="Phone (03xx-xxxxxxx)"
              placeholderTextColor={KKGS_THEME.inkMuted}
              keyboardType="phone-pad"
              style={s.input}
            />
            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="Mohalla Delivery Address"
              placeholderTextColor={KKGS_THEME.inkMuted}
              style={s.input}
            />
            <TextInput
              value={couponCode}
              onChangeText={setCouponCode}
              placeholder="Coupon code (try KKGS10)"
              placeholderTextColor={KKGS_THEME.inkMuted}
              style={s.input}
            />
          </View>

          <View style={[s.wrapRow, { marginTop: 10 }]}>
            {PAYMENT_METHODS.map((m) => (
              <Pressable
                key={m}
                onPress={() => setPaymentMethod(m)}
                style={[s.pillBtn, paymentMethod === m && s.pillBtnActive]}
              >
                <Text
                  style={[s.pillText, paymentMethod === m && s.pillTextActive]}
                >
                  {PAYMENT_METHOD_META[m].label}
                </Text>
              </Pressable>
            ))}
          </View>

          {(paymentMethod === "EASYPAISA" ||
            paymentMethod === "JAZZCASH" ||
            paymentMethod === "BANK_TRANSFER") && (
            <View style={{ marginTop: 8, gap: 6 }}>
              <NativeCopyPill
                label={paymentMethod === "BANK_TRANSFER" ? "IBAN" : paymentMethod}
                value={
                  paymentMethod === "EASYPAISA"
                    ? settings.easypaisaNumber
                    : paymentMethod === "JAZZCASH"
                    ? settings.jazzcashNumber
                    : settings.bankIban
                }
              />
              <TextInput
                value={manualTxRef}
                onChangeText={setManualTxRef}
                placeholder="Enter TID / Bank Reference (Required)"
                placeholderTextColor={KKGS_THEME.inkMuted}
                style={s.input}
              />
              <Pressable
                style={receiptAttached ? s.emeraldBtn : s.pillBtnWarn}
                onPress={() =>
                  setReceiptAttached(`receipt-${Date.now().toString().slice(-4)}.jpg`)
                }
              >
                <Text style={receiptAttached ? s.primaryBtnText : s.pillText}>
                  {receiptAttached
                    ? `Receipt Attached (${receiptAttached}) ✓`
                    : "Upload Payment Receipt Screenshot (Required)"}
                </Text>
              </Pressable>
            </View>
          )}

          {(() => {
            const needsManualReceipt =
              paymentMethod === "EASYPAISA" ||
              paymentMethod === "JAZZCASH" ||
              paymentMethod === "BANK_TRANSFER";
            const canConfirm =
              !needsManualReceipt ||
              (Boolean(manualTxRef.trim()) && Boolean(receiptAttached));
            return (
              <Pressable
                style={[canConfirm ? s.primaryBtn : s.pillBtn, { marginTop: 12 }]}
                disabled={!canConfirm}
                onPress={async () => {
                  const ord = await placeOrder({
                    channel: "STOREFRONT",
                    customerName,
                    customerPhone,
                    address,
                    paymentMethod,
                    couponCode,
                    txRef: manualTxRef,
                    receiptUrl: receiptAttached || undefined,
                  });
                  setLastOrder(ord);
                  setManualTxRef("");
                  setReceiptAttached("");
                }}
              >
                <Text style={canConfirm ? s.primaryBtnText : s.pillText}>
                  {canConfirm
                    ? "Confirm Storefront Order"
                    : "Enter TID & Upload Receipt First"}
                </Text>
              </Pressable>
            );
          })()}
        </View>
      ) : null}

      {/* Animations & Receipt/Track Links after Order */}
      {lastOrder ? (
        <View style={s.stack}>
          <NativeOrderCelebration code={lastOrder.code} />
          <NativeManualPaymentSequence
            methodLabel={PAYMENT_METHOD_META[lastOrder.paymentMethod].label}
            totalLabel={formatPkr(paisa(lastOrder.totalPaisa))}
            txRef={lastOrder.txRef}
            isKhata={lastOrder.paymentMethod === "KHATA"}
          />
          <NativeOrderTruckSequence
            orderCode={lastOrder.code}
            totalLabel={formatPkr(paisa(lastOrder.totalPaisa))}
          />
          <View style={s.rowGap}>
            <Pressable
              style={[s.primaryBtn, { flex: 1 }]}
              onPress={() => setTrackingOrder(lastOrder)}
            >
              <Text style={s.primaryBtnText}>Track #{lastOrder.code}</Text>
            </Pressable>
            <Pressable
              style={[s.emeraldBtn, { flex: 1 }]}
              onPress={() => setReceiptOrder(lastOrder)}
            >
              <Text style={s.primaryBtnText}>Digital Receipt</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {/* Track Existing Order */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Track Order (/s/{settings.slug}/track)</Text>
        <View style={[s.rowGap, { marginTop: 6 }]}>
          <TextInput
            value={trackCode}
            onChangeText={setTrackCode}
            placeholder="Enter code (e.g. TRK-4821)"
            placeholderTextColor={KKGS_THEME.inkMuted}
            style={[s.input, { flex: 1 }]}
          />
          <Pressable
            style={s.pillBtnActive}
            onPress={() => {
              const q = trackCode.trim().toUpperCase();
              const found =
                orders.find((o) => o.code.toUpperCase() === q) ?? orders[0];
              if (found) setTrackingOrder(found);
            }}
          >
            <Text style={s.pillTextActive}>Track</Text>
          </Pressable>
        </View>
      </View>

      {/* Newsletter */}
      <View style={s.card}>
        <Text style={s.cardTitle}>KKGS Alerts &amp; Newsletter</Text>
        <Text style={s.itemSub}>
          Cart reminders, payment pending, order ready &amp; live sales.
        </Text>
        <View style={[s.rowGap, { marginTop: 8 }]}>
          <TextInput
            value={newsletterContact}
            onChangeText={setNewsletterContact}
            placeholder="Email or WhatsApp (03xx...)"
            placeholderTextColor={KKGS_THEME.inkMuted}
            style={[s.input, { flex: 1 }]}
          />
          <Pressable
            style={s.pillBtnActive}
            onPress={async () => {
              if (!newsletterContact.trim()) return;
              Vibration.vibrate(15);
              await newsletterSubscribe(newsletterContact.trim());
              setNewsletterDone(true);
              setNewsletterContact("");
            }}
          >
            <Text style={s.pillTextActive}>Join</Text>
          </Pressable>
        </View>
        {newsletterDone ? (
          <Text style={[s.successText, { marginTop: 6 }]}>
            Subscribed to KKGS Portal alerts!
          </Text>
        ) : null}
      </View>
    </View>
  );
}
