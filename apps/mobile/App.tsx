import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { PAYMENT_METHOD_META, type PaymentMethodType } from "@dukaan/contracts";
import {
  formatMobilePkr,
  MOBILE_CATALOG,
  parseMobileParchi,
  PAYMENT_METHODS,
} from "./src/data/catalog";
import { KKGS_THEME } from "./src/theme";

type TabKey = "SHOP" | "POS" | "KHATA" | "CNIC";
type RoleKey = "OWNER" | "ADMIN" | "MANAGER" | "STAFF" | "CUSTOMER";

export default function App() {
  const [tab, setTab] = useState<TabKey>("SHOP");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [parchiText, setParchiText] = useState("");
  const [parchiTab, setParchiTab] = useState<"MATCHED" | "REMAINING">("MATCHED");
  const [couponCode, setCouponCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>("COD");
  const [orderNotice, setOrderNotice] = useState<string | null>(null);
  const [role, setRole] = useState<RoleKey>("CUSTOMER");

  const pulseAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.45,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulseAnim]);

  const subtotalPaisa = Object.entries(cart).reduce((sum, [id, qty]) => {
    const item = MOBILE_CATALOG.find((i) => i.id === id);
    return sum + (item ? item.unitPricePaisa * qty : 0);
  }, 0);
  const discountPaisa =
    couponCode.trim().toUpperCase() === "KKGS10" && subtotalPaisa >= 50000
      ? Math.min(50000, Math.round(subtotalPaisa * 0.1))
      : 0;
  const netTotalPaisa = subtotalPaisa - discountPaisa;

  const parchi = parchiText.trim() ? parseMobileParchi(parchiText) : null;

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" backgroundColor={KKGS_THEME.pine} />

      {/* Animated Live Event Top Banner */}
      <View style={styles.liveBanner}>
        <Animated.View style={[styles.liveDot, { opacity: pulseAnim }]} />
        <Text style={styles.liveBannerText}>
          LIVE SALE · Code KKGS10 for 10% OFF Rashan
        </Text>
      </View>

      {/* KKGS Header */}
      <View style={styles.header}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoText}>KKGS</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Kamran Karyana General Store</Text>
          <Text style={styles.headerSub}>Mobile Portal · Paper, Pine &amp; Pixels</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {tab === "SHOP" ? (
          <View style={styles.sectionStack}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Parchi Quick-Order &amp; Alternatives</Text>
              <TextInput
                value={parchiText}
                onChangeText={setParchiText}
                placeholder="e.g. lifebuoy soap, brite surf, lemon max bar"
                placeholderTextColor={KKGS_THEME.inkMuted}
                style={styles.input}
              />
              {parchi ? (
                <View style={{ marginTop: 10 }}>
                  <View style={styles.rowGap}>
                    <Pressable
                      onPress={() => setParchiTab("MATCHED")}
                      style={[
                        styles.pillBtn,
                        parchiTab === "MATCHED" && styles.pillBtnActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.pillText,
                          parchiTab === "MATCHED" && styles.pillTextActive,
                        ]}
                      >
                        Matched ({parchi.matched.length})
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => setParchiTab("REMAINING")}
                      style={[
                        styles.pillBtn,
                        parchiTab === "REMAINING" && styles.pillBtnWarn,
                      ]}
                    >
                      <Text style={styles.pillText}>
                        Remaining ({parchi.remaining.length})
                      </Text>
                    </Pressable>
                  </View>

                  {parchiTab === "MATCHED" ? (
                    <View style={{ marginTop: 8 }}>
                      {parchi.matched.map((m) => (
                        <Text key={m.item.id} style={styles.itemSub}>
                          • {m.item.name} ({formatMobilePkr(m.item.unitPricePaisa)})
                        </Text>
                      ))}
                      {parchi.matched.length > 0 ? (
                        <Pressable
                          style={styles.primaryBtn}
                          onPress={() => {
                            setCart((prev) => {
                              const next = { ...prev };
                              for (const m of parchi.matched) {
                                next[m.item.id] = (next[m.item.id] ?? 0) + m.qty;
                              }
                              return next;
                            });
                          }}
                        >
                          <Text style={styles.primaryBtnText}>Add Matched to Cart</Text>
                        </Pressable>
                      ) : null}
                    </View>
                  ) : (
                    <View style={{ marginTop: 8, gap: 6 }}>
                      {parchi.remaining.map((missing) => (
                        <View key={missing} style={styles.warnBox}>
                          <Text style={styles.itemTitle}>
                            {missing} (Not in stock)
                          </Text>
                          <Text style={styles.itemSub}>
                            Tap an alternative to add:
                          </Text>
                          <View style={[styles.rowGap, { marginTop: 6, flexWrap: "wrap" }]}>
                            {MOBILE_CATALOG.slice(5, 7).map((alt) => (
                              <Pressable
                                key={alt.id}
                                style={styles.pillBtn}
                                onPress={() =>
                                  setCart((prev) => ({
                                    ...prev,
                                    [alt.id]: (prev[alt.id] ?? 0) + 1,
                                  }))
                                }
                              >
                                <Text style={styles.pillText}>
                                  + {alt.name} ({formatMobilePkr(alt.unitPricePaisa)})
                                </Text>
                              </Pressable>
                            ))}
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              ) : null}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Storefront Catalog</Text>
              {MOBILE_CATALOG.map((item) => (
                <View key={item.id} style={styles.catalogRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{item.name}</Text>
                    <Text style={styles.itemSub}>
                      {item.nameUr} · {formatMobilePkr(item.unitPricePaisa)} / {item.unit}
                    </Text>
                  </View>
                  <Pressable
                    style={styles.pillBtnActive}
                    onPress={() =>
                      setCart((prev) => ({
                        ...prev,
                        [item.id]: (prev[item.id] ?? 0) + 1,
                      }))
                    }
                  >
                    <Text style={styles.pillTextActive}>
                      Add {cart[item.id] ? `(${cart[item.id]})` : ""}
                    </Text>
                  </Pressable>
                </View>
              ))}
            </View>

            {subtotalPaisa > 0 ? (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>
                  Checkout · {formatMobilePkr(netTotalPaisa)}
                </Text>
                <TextInput
                  value={couponCode}
                  onChangeText={setCouponCode}
                  placeholder="Coupon code (try KKGS10)"
                  placeholderTextColor={KKGS_THEME.inkMuted}
                  style={[styles.input, { marginTop: 8 }]}
                />
                <View style={[styles.rowGap, { marginTop: 10, flexWrap: "wrap" }]}>
                  {PAYMENT_METHODS.map((m) => (
                    <Pressable
                      key={m}
                      onPress={() => setPaymentMethod(m)}
                      style={[
                        styles.pillBtn,
                        paymentMethod === m && styles.pillBtnActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.pillText,
                          paymentMethod === m && styles.pillTextActive,
                        ]}
                      >
                        {PAYMENT_METHOD_META[m].label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                <Pressable
                  style={[styles.primaryBtn, { marginTop: 12 }]}
                  onPress={() => {
                    setOrderNotice(
                      `Order placed via ${PAYMENT_METHOD_META[paymentMethod].label} (${formatMobilePkr(netTotalPaisa)})`
                    );
                    setCart({});
                  }}
                >
                  <Text style={styles.primaryBtnText}>Confirm Order</Text>
                </Pressable>
              </View>
            ) : null}

            {orderNotice ? (
              <View style={styles.successBox}>
                <Text style={styles.successText}>{orderNotice}</Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {tab === "POS" ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Counter POS Quick Summary</Text>
            <Text style={styles.itemSub}>
              Offline-ready mobile counter mode. Use Storefront tab to add items and select Easypaisa, JazzCash, Bank Transfer, COD, Pickup, or Khata.
            </Text>
            <Text style={[styles.kpiValue, { marginTop: 12 }]}>
              {formatMobilePkr(netTotalPaisa)}
            </Text>
          </View>
        ) : null}

        {tab === "KHATA" ? (
          <View style={styles.sectionStack}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Khata &amp; Notifications</Text>
              <Text style={styles.kpiValue}>Rs 4,500</Text>
              <Text style={styles.itemSub}>
                Manual partial payments confirmed by Admin, Manager, or Owner.
              </Text>
            </View>
            <View style={styles.card}>
              <Text style={styles.itemTitle}>• Payment Pending Manual Verify</Text>
              <Text style={styles.itemSub}>Easypaisa TID #88412 · Rs 1,450</Text>
              <Text style={[styles.itemTitle, { marginTop: 8 }]}>
                • Order Ready for Pickup / Dispatch
              </Text>
              <Text style={styles.itemSub}>Order #TRK-4821 packed · Shelf B2</Text>
            </View>
          </View>
        ) : null}

        {tab === "CNIC" ? (
          <View style={styles.sectionStack}>
            <View style={[styles.rowGap, { flexWrap: "wrap" }]}>
              {(["OWNER", "ADMIN", "MANAGER", "STAFF", "CUSTOMER"] as RoleKey[]).map(
                (r) => (
                  <Pressable
                    key={r}
                    onPress={() => setRole(r)}
                    style={[styles.pillBtn, role === r && styles.pillBtnActive]}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        role === r && styles.pillTextActive,
                      ]}
                    >
                      {r}
                    </Text>
                  </Pressable>
                )
              )}
            </View>
            <View style={styles.cnicCard}>
              <View style={styles.cnicHeader}>
                <Text style={styles.cnicHeaderTitle}>
                  KAMRAN KARYANA GENERAL STORE (KKGS)
                </Text>
                <Text style={styles.cnicRole}>{role}</Text>
              </View>
              <View style={styles.cnicBody}>
                <Text style={styles.cnicLabel}>HOLDER NAME</Text>
                <Text style={styles.cnicName}>
                  {role === "OWNER"
                    ? "Haji Kamran"
                    : role === "ADMIN"
                    ? "Platform Ops Admin"
                    : role === "MANAGER"
                    ? "Kamran Ali"
                    : role === "STAFF"
                    ? "Zeeshan Khan"
                    : "Tariq Mahmood"}
                </Text>
                <Text style={[styles.cnicLabel, { marginTop: 10 }]}>DUKAAN ID</Text>
                <Text style={styles.cnicId}>42101-8849201-{role.length}</Text>
              </View>
            </View>
          </View>
        ) : null}
      </ScrollView>

      {/* Bottom Tab Bar */}
      <View style={styles.tabBar}>
        {(
          [
            ["SHOP", "Store"],
            ["POS", "Counter"],
            ["KHATA", "Khata"],
            ["CNIC", "ID Card"],
          ] as Array<[TabKey, string]>
        ).map(([key, label]) => (
          <Pressable
            key={key}
            onPress={() => setTab(key)}
            style={styles.tabItem}
          >
            <Text
              style={[
                styles.tabLabel,
                tab === key && styles.tabLabelActive,
              ]}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: KKGS_THEME.paper },
  liveBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: KKGS_THEME.emerald,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#FFFFFF" },
  liveBannerText: { color: "#FFFFFF", fontSize: 11, fontWeight: "700" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: KKGS_THEME.surface,
    borderBottomWidth: 1,
    borderBottomColor: KKGS_THEME.line,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  logoBadge: {
    backgroundColor: KKGS_THEME.pine,
    borderColor: KKGS_THEME.brass,
    borderWidth: 2,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  logoText: { color: "#FFFFFF", fontWeight: "900", fontSize: 13, letterSpacing: 1 },
  headerTitle: { color: KKGS_THEME.pine, fontWeight: "800", fontSize: 15 },
  headerSub: { color: KKGS_THEME.inkSecondary, fontSize: 11 },
  scrollContent: { padding: 14, paddingBottom: 32 },
  sectionStack: { gap: 12 },
  card: {
    backgroundColor: KKGS_THEME.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: KKGS_THEME.line,
    padding: 14,
  },
  cardTitle: { color: KKGS_THEME.pine, fontWeight: "800", fontSize: 14, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: KKGS_THEME.line,
    backgroundColor: KKGS_THEME.paper,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: KKGS_THEME.ink,
  },
  rowGap: { flexDirection: "row", alignItems: "center", gap: 8 },
  pillBtn: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: KKGS_THEME.line,
    backgroundColor: KKGS_THEME.paper,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  pillBtnActive: {
    borderRadius: 999,
    backgroundColor: KKGS_THEME.pine,
    borderColor: KKGS_THEME.pine,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pillBtnWarn: {
    backgroundColor: "#FDF6E7",
    borderColor: KKGS_THEME.brass,
  },
  pillText: { fontSize: 11, fontWeight: "600", color: KKGS_THEME.ink },
  pillTextActive: { fontSize: 11, fontWeight: "700", color: "#FFFFFF" },
  primaryBtn: {
    marginTop: 8,
    backgroundColor: KKGS_THEME.emerald,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  primaryBtnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 13 },
  catalogRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: KKGS_THEME.mutedBg,
  },
  itemTitle: { color: KKGS_THEME.ink, fontWeight: "700", fontSize: 13 },
  itemSub: { color: KKGS_THEME.inkSecondary, fontSize: 11, marginTop: 2 },
  warnBox: {
    backgroundColor: "#FDF6E7",
    borderColor: KKGS_THEME.brass,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
  },
  successBox: {
    backgroundColor: "#E8F5EE",
    borderColor: KKGS_THEME.emerald,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
  },
  successText: { color: KKGS_THEME.emerald, fontWeight: "700", fontSize: 12 },
  kpiValue: { color: KKGS_THEME.pine, fontWeight: "900", fontSize: 24 },
  cnicCard: {
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: KKGS_THEME.pine,
    backgroundColor: "#FAF9F4",
  },
  cnicHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: KKGS_THEME.pine,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  cnicHeaderTitle: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  cnicRole: { color: "#F5D67B", fontSize: 10, fontWeight: "900" },
  cnicBody: { padding: 16 },
  cnicLabel: { color: KKGS_THEME.inkMuted, fontSize: 9, fontWeight: "700" },
  cnicName: { color: KKGS_THEME.ink, fontSize: 16, fontWeight: "800", marginTop: 2 },
  cnicId: { color: KKGS_THEME.pine, fontSize: 14, fontWeight: "700", marginTop: 2 },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: KKGS_THEME.line,
    backgroundColor: KKGS_THEME.surface,
    paddingVertical: 10,
  },
  tabItem: { flex: 1, alignItems: "center" },
  tabLabel: { fontSize: 12, fontWeight: "600", color: KKGS_THEME.inkMuted },
  tabLabelActive: { color: KKGS_THEME.pine, fontWeight: "800" },
});
