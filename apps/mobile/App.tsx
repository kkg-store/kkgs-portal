import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  BackHandler,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  Vibration,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { WebView } from "react-native-webview";
import { PAYMENT_METHOD_META, type PaymentMethodType } from "@dukaan/contracts";
import {
  formatMobilePkr,
  MOBILE_CATALOG,
  parseMobileParchi,
  PAYMENT_METHODS,
} from "./src/data/catalog";
import {
  NativeManualPaymentSequence,
  NativeOrderTruckSequence,
  NativeRubberStamp,
  NativeTarazuPreloader,
} from "./src/components/MobileAnimations";
import { KKGS_THEME } from "./src/theme";

const PortalWebView = WebView as unknown as React.ElementType;

type TabKey = "SHOP" | "POS" | "KHATA" | "CNIC";
type RoleKey = "OWNER" | "ADMIN" | "MANAGER" | "STAFF" | "CUSTOMER";

const DEFAULT_WEB_URL =
  process.env.EXPO_PUBLIC_WEB_URL || "https://kkgs-dukaan.vercel.app";

export default function App() {
  const [showPreloader, setShowPreloader] = useState(true);
  const [mode, setMode] = useState<"NATIVE" | "WEB">("NATIVE");
  const [portalUrl, setPortalUrl] = useState(DEFAULT_WEB_URL);
  const [urlInput, setUrlInput] = useState(DEFAULT_WEB_URL);
  const [showUrlBar, setShowUrlBar] = useState(false);
  const [webLoading, setWebLoading] = useState(true);
  const [webError, setWebError] = useState(false);
  const webViewRef = useRef<WebView | null>(null);
  const canGoBackRef = useRef(false);

  const [tab, setTab] = useState<TabKey>("SHOP");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [parchiText, setParchiText] = useState("");
  const [parchiTab, setParchiTab] = useState<"MATCHED" | "REMAINING">("MATCHED");
  const [couponCode, setCouponCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>("COD");
  const [manualTxRef, setManualTxRef] = useState("");
  const [lastOrder, setLastOrder] = useState<{
    code: string;
    totalLabel: string;
    method: PaymentMethodType;
    txRef: string;
  } | null>(null);
  const [newsletterContact, setNewsletterContact] = useState("");
  const [newsletterDone, setNewsletterDone] = useState(false);
  const [khataConfirmed, setKhataConfirmed] = useState(false);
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

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (mode === "WEB" && canGoBackRef.current && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [mode]);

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

      {showPreloader ? (
        <NativeTarazuPreloader onDone={() => setShowPreloader(false)} />
      ) : null}

      {/* Top Mode & Server Switcher Strip */}
      <View style={styles.topStrip}>
        <View style={styles.rowGap}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoText}>KKGS</Text>
          </View>
          <View>
            <Text style={styles.stripTitle}>KKGS Portal</Text>
            <Text style={styles.stripSub}>Kamran Karyana General Store</Text>
          </View>
        </View>
        <View style={styles.rowGap}>
          {mode === "WEB" ? (
            <Pressable
              onPress={() => setShowUrlBar((s) => !s)}
              style={styles.stripBtn}
            >
              <Text style={styles.stripBtnText}>URL</Text>
            </Pressable>
          ) : null}
          <Pressable
            onPress={() => {
              setWebError(false);
              setMode((m) => (m === "NATIVE" ? "WEB" : "NATIVE"));
            }}
            style={styles.stripBtn}
          >
            <Text style={styles.stripBtnText}>
              {mode === "NATIVE" ? "1:1 WebView" : "Native App"}
            </Text>
          </Pressable>
        </View>
      </View>

      {showUrlBar && mode === "WEB" ? (
        <View style={styles.urlBar}>
          <TextInput
            value={urlInput}
            onChangeText={setUrlInput}
            placeholder="https://your-kkgs-portal.vercel.app or http://192.168.1.x:3000"
            placeholderTextColor={KKGS_THEME.inkMuted}
            autoCapitalize="none"
            style={[styles.input, { flex: 1 }]}
          />
          <Pressable
            style={styles.pillBtnActive}
            onPress={() => {
              setWebError(false);
              setWebLoading(true);
              setPortalUrl(urlInput.trim() || DEFAULT_WEB_URL);
              setShowUrlBar(false);
            }}
          >
            <Text style={styles.pillTextActive}>Go</Text>
          </Pressable>
        </View>
      ) : null}

      {mode === "WEB" && !webError ? (
        <View style={{ flex: 1 }}>
          <PortalWebView
            ref={webViewRef}
            source={{ uri: portalUrl }}
            javaScriptEnabled
            domStorageEnabled
            allowFileAccess
            mediaPlaybackRequiresUserAction={false}
            onNavigationStateChange={(nav: { canGoBack: boolean }) => {
              canGoBackRef.current = nav.canGoBack;
            }}
            onLoadStart={() => setWebLoading(true)}
            onLoadEnd={() => setWebLoading(false)}
            onError={() => {
              setWebLoading(false);
              setWebError(true);
            }}
            style={{ flex: 1, backgroundColor: KKGS_THEME.paper }}
          />
          {webLoading ? (
            <View style={styles.webLoaderOverlay}>
              <View style={styles.logoBadge}>
                <Text style={styles.logoText}>KKGS</Text>
              </View>
              <ActivityIndicator
                size="large"
                color={KKGS_THEME.pine}
                style={{ marginTop: 12 }}
              />
              <Text style={[styles.itemSub, { marginTop: 8 }]}>
                Loading KKGS Portal...
              </Text>
            </View>
          ) : null}
        </View>
      ) : mode === "WEB" && webError ? (
        <View style={styles.errorContainer}>
          <Text style={styles.cardTitle}>Portal Server Unreachable</Text>
          <Text style={[styles.itemSub, { textAlign: "center", marginBottom: 14 }]}>
            Could not reach {portalUrl}. Tap URL above to set your deployed Vercel
            or local LAN URL, or switch to Native App.
          </Text>
          <View style={styles.rowGap}>
            <Pressable
              style={styles.pillBtnActive}
              onPress={() => {
                setWebError(false);
                setWebLoading(true);
                webViewRef.current?.reload();
              }}
            >
              <Text style={styles.pillTextActive}>Retry</Text>
            </Pressable>
            <Pressable
              style={styles.pillBtn}
              onPress={() => setMode("NATIVE")}
            >
              <Text style={styles.pillText}>Back to Native App</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          {/* Animated Live Event Top Banner */}
          <View style={styles.liveBanner}>
            <Animated.View style={[styles.liveDot, { opacity: pulseAnim }]} />
            <Text style={styles.liveBannerText}>
              LIVE SALE · Code KKGS10 for 10% OFF Rashan
            </Text>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent}>
            {tab === "SHOP" ? (
              <View style={styles.sectionStack}>
                {/* Rashan Quick Pack */}
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Monthly Rashan Pack</Text>
                  <Text style={styles.itemSub}>
                    1-tap staples bundle (Atta, Rice, Sugar, Oil, Tea)
                  </Text>
                  <Pressable
                    style={[styles.primaryBtn, { marginTop: 8 }]}
                    onPress={() => {
                      Vibration.vibrate(15);
                      setCart((prev) => ({
                        ...prev,
                        atta: (prev.atta ?? 0) + 1,
                        rice: (prev.rice ?? 0) + 2,
                        sugar: (prev.sugar ?? 0) + 2,
                        oil: (prev.oil ?? 0) + 1,
                        tea: (prev.tea ?? 0) + 1,
                      }));
                    }}
                  >
                    <Text style={styles.primaryBtnText}>
                      Add Rs 3,660 Starter Rashan Pack
                    </Text>
                  </Pressable>
                </View>

                {/* Parchi Quick-Order & Remaining Items Alternatives */}
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>
                    Parchi Quick-Order &amp; Alternatives
                  </Text>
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
                                Vibration.vibrate(15);
                                setCart((prev) => {
                                  const next = { ...prev };
                                  for (const m of parchi.matched) {
                                    next[m.item.id] = (next[m.item.id] ?? 0) + m.qty;
                                  }
                                  return next;
                                });
                              }}
                            >
                              <Text style={styles.primaryBtnText}>
                                Add Matched to Cart
                              </Text>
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
                                Alternatives (tap to add):
                              </Text>
                              <View style={[styles.rowGap, { marginTop: 6, flexWrap: "wrap" }]}>
                                {MOBILE_CATALOG.slice(5, 7).map((alt) => (
                                  <Pressable
                                    key={alt.id}
                                    style={styles.pillBtn}
                                    onPress={() => {
                                      Vibration.vibrate(15);
                                      setCart((prev) => ({
                                        ...prev,
                                        [alt.id]: (prev[alt.id] ?? 0) + 1,
                                      }));
                                    }}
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
                          {item.nameUr} · {formatMobilePkr(item.unitPricePaisa)} /{" "}
                          {item.unit}
                        </Text>
                      </View>
                      <Pressable
                        style={styles.pillBtnActive}
                        onPress={() => {
                          Vibration.vibrate(10);
                          setCart((prev) => ({
                            ...prev,
                            [item.id]: (prev[item.id] ?? 0) + 1,
                          }));
                        }}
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
                      style={[styles.input, { marginTop: 6 }]}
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
                    {paymentMethod === "EASYPAISA" ||
                    paymentMethod === "JAZZCASH" ||
                    paymentMethod === "BANK_TRANSFER" ? (
                      <TextInput
                        value={manualTxRef}
                        onChangeText={setManualTxRef}
                        placeholder="Enter TID / Bank Ref (verified manually)"
                        placeholderTextColor={KKGS_THEME.inkMuted}
                        style={[styles.input, { marginTop: 8 }]}
                      />
                    ) : null}
                    <Pressable
                      style={[styles.primaryBtn, { marginTop: 12 }]}
                      onPress={() => {
                        Vibration.vibrate(25);
                        setLastOrder({
                          code: `TRK-${Date.now().toString().slice(-4)}`,
                          totalLabel: formatMobilePkr(netTotalPaisa),
                          method: paymentMethod,
                          txRef: manualTxRef.trim(),
                        });
                        setCart({});
                        setManualTxRef("");
                      }}
                    >
                      <Text style={styles.primaryBtnText}>Confirm Order</Text>
                    </Pressable>
                  </View>
                ) : null}

                {lastOrder ? (
                  <View style={styles.sectionStack}>
                    <NativeManualPaymentSequence
                      methodLabel={PAYMENT_METHOD_META[lastOrder.method].label}
                      totalLabel={lastOrder.totalLabel}
                      txRef={lastOrder.txRef || undefined}
                      isKhata={lastOrder.method === "KHATA"}
                    />
                    <NativeOrderTruckSequence
                      orderCode={lastOrder.code}
                      totalLabel={lastOrder.totalLabel}
                    />
                  </View>
                ) : null}

                {/* Newsletter Signup */}
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>KKGS Alerts &amp; Newsletter</Text>
                  <Text style={styles.itemSub}>
                    Cart reminders, payment pending, order ready &amp; live sales.
                  </Text>
                  <View style={[styles.rowGap, { marginTop: 8 }]}>
                    <TextInput
                      value={newsletterContact}
                      onChangeText={setNewsletterContact}
                      placeholder="Email or WhatsApp (03xx...)"
                      placeholderTextColor={KKGS_THEME.inkMuted}
                      style={[styles.input, { flex: 1 }]}
                    />
                    <Pressable
                      style={styles.pillBtnActive}
                      onPress={() => {
                        if (newsletterContact.trim()) {
                          Vibration.vibrate(15);
                          setNewsletterDone(true);
                          setNewsletterContact("");
                        }
                      }}
                    >
                      <Text style={styles.pillTextActive}>Join</Text>
                    </Pressable>
                  </View>
                  {newsletterDone ? (
                    <Text style={[styles.successText, { marginTop: 6 }]}>
                      Subscribed to KKGS Portal alerts!
                    </Text>
                  ) : null}
                </View>
              </View>
            ) : null}

            {tab === "POS" ? (
              <View style={styles.sectionStack}>
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Counter POS Quick Summary</Text>
                  <Text style={styles.itemSub}>
                    Offline-ready mobile counter mode with integer paisa math.
                  </Text>
                  <Text style={[styles.kpiValue, { marginTop: 12 }]}>
                    {formatMobilePkr(netTotalPaisa)}
                  </Text>
                </View>
              </View>
            ) : null}

            {tab === "KHATA" ? (
              <View style={styles.sectionStack}>
                <View style={styles.card}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <View>
                      <Text style={styles.cardTitle}>Khata &amp; Notifications</Text>
                      <Text style={styles.kpiValue}>Rs 4,500</Text>
                    </View>
                    {khataConfirmed ? <NativeRubberStamp label="WASOOL" /> : null}
                  </View>
                  <Text style={[styles.itemSub, { marginTop: 6 }]}>
                    Confirmed manually after partial payment added manually by Admin, Manager, or Owner.
                  </Text>
                  <Pressable
                    style={[styles.primaryBtn, { marginTop: 10 }]}
                    onPress={() => {
                      Vibration.vibrate(20);
                      setKhataConfirmed(true);
                    }}
                  >
                    <Text style={styles.primaryBtnText}>
                      {khataConfirmed ? "Partial Payment Confirmed" : "Confirm Manual Partial Payment"}
                    </Text>
                  </Pressable>
                </View>
                <View style={styles.card}>
                  <Text style={styles.itemTitle}>
                    • Payment Pending Manual Verify
                  </Text>
                  <Text style={styles.itemSub}>
                    Easypaisa TID #88412 · Rs 1,450
                  </Text>
                  <Text style={[styles.itemTitle, { marginTop: 8 }]}>
                    • Order Ready for Pickup / Dispatch
                  </Text>
                  <Text style={styles.itemSub}>
                    Order #TRK-4821 packed · Shelf B2
                  </Text>
                </View>
              </View>
            ) : null}

            {tab === "CNIC" ? (
              <View style={styles.sectionStack}>
                <View style={[styles.rowGap, { flexWrap: "wrap" }]}>
                  {(
                    ["OWNER", "ADMIN", "MANAGER", "STAFF", "CUSTOMER"] as RoleKey[]
                  ).map((r) => (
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
                  ))}
                </View>
                <View style={styles.cnicCard}>
                  <View style={styles.cnicHeader}>
                    <Text style={styles.cnicHeaderTitle}>
                      KKGS PORTAL · KAMRAN KARYANA GENERAL STORE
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
                    <Text style={[styles.cnicLabel, { marginTop: 10 }]}>
                      DUKAAN ID
                    </Text>
                    <Text style={styles.cnicId}>
                      42101-8849201-{role.length}
                    </Text>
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
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: KKGS_THEME.paper },
  topStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: KKGS_THEME.pine,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  stripTitle: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  stripSub: { color: "rgba(255,255,255,0.75)", fontSize: 9 },
  stripBtn: {
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  stripBtnText: { color: "#FFFFFF", fontSize: 10, fontWeight: "700" },
  urlBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: KKGS_THEME.surface,
    borderBottomWidth: 1,
    borderBottomColor: KKGS_THEME.line,
    padding: 8,
  },
  webLoaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: KKGS_THEME.paper,
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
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
  logoBadge: {
    backgroundColor: KKGS_THEME.pine,
    borderColor: KKGS_THEME.brass,
    borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  logoText: { color: "#FFFFFF", fontWeight: "900", fontSize: 11, letterSpacing: 1 },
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
  cnicHeaderTitle: { color: "#FFFFFF", fontSize: 9, fontWeight: "800" },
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
