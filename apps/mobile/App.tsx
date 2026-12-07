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
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { WebView } from "react-native-webview";
import {
  NativeCartPop,
  NativeChaiDoodle,
  NativeSkeletonList,
  NativeTarazuCartTilt,
  NativeTarazuPreloader,
} from "./src/components/MobileAnimations";
import { PortalModals } from "./src/components/Modals";
import { BackofficeScreen } from "./src/screens/BackofficeScreen";
import { KhataScreen } from "./src/screens/KhataScreen";
import { OpsScreen } from "./src/screens/OpsScreen";
import { PosScreen } from "./src/screens/PosScreen";
import {
  AdminManagerHomeScreen,
  CustomerHomeScreen,
  OwnerHomeScreen,
  StaffHomeScreen,
} from "./src/screens/RoleHomeScreens";
import { KkgsPortalProvider, usePortal } from "./src/services/store";
import { KKGS_THEME } from "./src/theme";
import type { AppSection } from "./src/types/portal";

const PortalWebView = WebView as unknown as React.ElementType;

const TABS: Array<{ key: AppSection; label: string }> = [
  { key: "SHOP", label: "Shop" },
  { key: "POS", label: "POS" },
  { key: "OPS", label: "Pack/Rider" },
  { key: "KHATA", label: "Khata" },
  { key: "BACKOFFICE", label: "Backoffice" },
];

function PortalShell() {
  const {
    section,
    setSection,
    role,
    setRole,
    isOnline,
    unreadCount,
    setShowNotifications,
    setShowAiCopilot,
    settings,
    toggleLanguage,
    cart,
  } = usePortal();

  const [showPreloader, setShowPreloader] = useState(true);
  const [roleLoading, setRoleLoading] = useState(false);
  const [logoTaps, setLogoTaps] = useState(0);
  const [chaiBreak, setChaiBreak] = useState(false);
  const [webMode, setWebMode] = useState(false);
  const [portalUrl, setPortalUrl] = useState(settings.apiBaseUrl);
  const [urlInput, setUrlInput] = useState(settings.apiBaseUrl);
  const [showUrlBar, setShowUrlBar] = useState(false);
  const [webLoading, setWebLoading] = useState(true);
  const [webError, setWebError] = useState(false);
  const webViewRef = useRef<WebView | null>(null);
  const canGoBackRef = useRef(false);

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
      if (webMode && canGoBackRef.current && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [webMode]);

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" backgroundColor={KKGS_THEME.pine} />

      {showPreloader ? (
        <NativeTarazuPreloader onDone={() => setShowPreloader(false)} />
      ) : null}

      {/* Top Header */}
      <View style={styles.topStrip}>
        <View style={styles.rowGap}>
          <Pressable
            onPress={() => {
              const next = logoTaps + 1;
              setLogoTaps(next);
              if (next >= 7) {
                setChaiBreak((b) => !b);
                setLogoTaps(0);
              }
            }}
            style={styles.logoBadge}
          >
            <Text style={styles.logoText}>KKGS</Text>
          </Pressable>
          <View>
            <Text style={styles.stripTitle}>KKGS Portal</Text>
            <Text style={styles.stripSub}>
              {role} · {isOnline ? "Synced" : "Offline Mode"}
            </Text>
          </View>
        </View>

        <View style={styles.rowGap}>
          <Pressable
            onPress={() => setShowAiCopilot(true)}
            style={styles.stripBtn}
          >
            <Text style={styles.stripBtnText}>AI</Text>
          </Pressable>
          <Pressable
            onPress={() => setShowNotifications(true)}
            style={styles.stripBtn}
          >
            <Text style={styles.stripBtnText}>
              Alerts{unreadCount > 0 ? ` (${unreadCount})` : ""}
            </Text>
          </Pressable>
          <Pressable onPress={toggleLanguage} style={styles.stripBtn}>
            <Text style={styles.stripBtnText}>
              {settings.language.toUpperCase()}
            </Text>
          </Pressable>
          {webMode ? (
            <Pressable
              onPress={() => setWebMode(false)}
              style={styles.stripBtn}
            >
              <Text style={styles.stripBtnText}>Native</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {webMode && showUrlBar ? (
        <View style={styles.urlBar}>
          <TextInput
            value={urlInput}
            onChangeText={setUrlInput}
            placeholder="https://kkgs-dukaan.vercel.app"
            autoCapitalize="none"
            style={[styles.input, { flex: 1 }]}
          />
          <Pressable
            style={styles.goBtn}
            onPress={() => {
              setWebError(false);
              setWebLoading(true);
              setPortalUrl(urlInput.trim() || settings.apiBaseUrl);
              setShowUrlBar(false);
            }}
          >
            <Text style={styles.goBtnText}>Go</Text>
          </Pressable>
        </View>
      ) : null}

      {webMode && !webError ? (
        <View style={{ flex: 1 }}>
          <PortalWebView
            ref={webViewRef}
            source={{ uri: portalUrl }}
            javaScriptEnabled
            domStorageEnabled
            onNavigationStateChange={(nav: { canGoBack: boolean }) => {
              canGoBackRef.current = nav.canGoBack;
            }}
            onLoadStart={() => setWebLoading(true)}
            onLoadEnd={() => setWebLoading(false)}
            onError={() => {
              setWebLoading(false);
              setWebError(true);
            }}
            style={{ flex: 1 }}
          />
          {webLoading ? (
            <View style={styles.webLoaderOverlay}>
              <ActivityIndicator size="large" color={KKGS_THEME.pine} />
            </View>
          ) : null}
        </View>
      ) : webMode && webError ? (
        <View style={styles.errorContainer}>
          <Text style={styles.stripTitle}>Portal Server Unreachable</Text>
          <Pressable
            style={[styles.goBtn, { marginTop: 12 }]}
            onPress={() => setWebMode(false)}
          >
            <Text style={styles.goBtnText}>Back to Native App</Text>
          </Pressable>
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          {/* Live Event Top Banner */}
          <View style={styles.liveBanner}>
            <Animated.View style={[styles.liveDot, { opacity: pulseAnim }]} />
            <Text style={styles.liveBannerText}>
              LIVE SALE · Code KKGS10 for 10% OFF Rashan
              {cartCount > 0 ? ` · Cart (${cartCount})` : ""}
            </Text>
            <NativeTarazuCartTilt count={cartCount} />
          </View>

          {/* Role View Switcher (Customer / Staff / Admin-Mgr / Owner) */}
          <View style={styles.roleStrip}>
            {(
              [
                ["CUSTOMER", "Customer"],
                ["CASHIER", "Staff"],
                ["MANAGER", "Admin/Mgr"],
                ["OWNER", "Owner"],
              ] as const
            ).map(([rKey, rLabel]) => {
              const active =
                (rKey === "CUSTOMER" && role === "CUSTOMER") ||
                (rKey === "CASHIER" &&
                  (role === "CASHIER" || role === "PACKER" || role === "RIDER")) ||
                (rKey === "MANAGER" &&
                  (role === "MANAGER" || role === "SUPER_ADMIN")) ||
                (rKey === "OWNER" &&
                  (role === "OWNER" || role === "ACCOUNTANT"));
              return (
                <Pressable
                  key={rKey}
                  onPress={() => {
                    setRole(rKey);
                    setSection("SHOP");
                    setRoleLoading(true);
                    setTimeout(() => setRoleLoading(false), 260);
                  }}
                  style={[styles.rolePill, active && styles.rolePillActive]}
                >
                  <Text
                    style={[
                      styles.rolePillText,
                      active && styles.rolePillTextActive,
                    ]}
                  >
                    {rLabel}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent}>
            {chaiBreak ? (
              <View style={{ marginBottom: 12 }}>
                <NativeChaiDoodle label="Chai Break Easter Egg Unlocked! Use code CHAI100 for Rs 100 OFF" />
              </View>
            ) : null}
            {roleLoading ? (
              <NativeSkeletonList rows={3} />
            ) : (
              <>
                {section === "SHOP" ? (
                  role === "CUSTOMER" ? (
                    <CustomerHomeScreen />
                  ) : role === "CASHIER" || role === "PACKER" || role === "RIDER" ? (
                    <StaffHomeScreen />
                  ) : role === "MANAGER" || role === "SUPER_ADMIN" ? (
                    <AdminManagerHomeScreen />
                  ) : (
                    <OwnerHomeScreen />
                  )
                ) : null}
                {section === "POS" ? <PosScreen /> : null}
                {section === "OPS" ? <OpsScreen /> : null}
                {section === "KHATA" ? <KhataScreen /> : null}
                {section === "BACKOFFICE" ? (
                  <BackofficeScreen
                    onOpenWebView={() => {
                      setWebError(false);
                      setShowUrlBar(true);
                      setWebMode(true);
                    }}
                  />
                ) : null}
              </>
            )}
          </ScrollView>

          {/* 5-Tab Bottom Bar */}
          <View style={styles.tabBar}>
            {TABS.map((t) => {
              const labelText =
                t.key === "SHOP" && cartCount > 0 ? `Shop (${cartCount})` : t.label;
              const btn = (
                <Pressable
                  key={t.key}
                  onPress={() => setSection(t.key)}
                  style={[styles.tabBtn, section === t.key && styles.tabBtnActive]}
                >
                  <Text
                    style={[
                      styles.tabText,
                      section === t.key && styles.tabTextActive,
                    ]}
                  >
                    {labelText}
                  </Text>
                </Pressable>
              );
              return t.key === "SHOP" ? (
                <View key={t.key} style={{ flex: 1 }}>
                  <NativeCartPop count={cartCount}>{btn}</NativeCartPop>
                </View>
              ) : (
                btn
              );
            })}
          </View>
        </View>
      )}

      <PortalModals />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <KkgsPortalProvider>
      <PortalShell />
    </KkgsPortalProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: KKGS_THEME.paper },
  rowGap: { flexDirection: "row", alignItems: "center", gap: 6 },
  topStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: KKGS_THEME.pine,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  logoBadge: {
    backgroundColor: KKGS_THEME.brass,
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  logoText: { color: "#FFFFFF", fontWeight: "900", fontSize: 11 },
  stripTitle: { color: "#FFFFFF", fontSize: 14, fontWeight: "900" },
  stripSub: { color: "#C8D7D3", fontSize: 10 },
  stripBtn: {
    backgroundColor: "rgba(255,255,255,0.16)",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  stripBtnText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  urlBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    backgroundColor: KKGS_THEME.surface,
    borderBottomWidth: 1,
    borderBottomColor: KKGS_THEME.line,
  },
  input: {
    borderWidth: 1,
    borderColor: KKGS_THEME.line,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12,
    color: KKGS_THEME.ink,
    backgroundColor: KKGS_THEME.paper,
  },
  goBtn: {
    backgroundColor: KKGS_THEME.pine,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  goBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12 },
  webLoaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: KKGS_THEME.paper,
    alignItems: "center",
    justifyContent: "center",
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: KKGS_THEME.pine,
    padding: 24,
  },
  liveBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#203431",
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 99,
    backgroundColor: "#4ADE80",
  },
  liveBannerText: { color: "#F6F7F6", fontSize: 11, fontWeight: "700" },
  roleStrip: {
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: KKGS_THEME.surface,
    borderBottomWidth: 1,
    borderBottomColor: KKGS_THEME.line,
  },
  rolePill: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 5,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: KKGS_THEME.line,
    backgroundColor: KKGS_THEME.paper,
  },
  rolePillActive: {
    backgroundColor: KKGS_THEME.pine,
    borderColor: KKGS_THEME.pine,
  },
  rolePillText: { fontSize: 10, fontWeight: "800", color: KKGS_THEME.inkSecondary },
  rolePillTextActive: { color: "#FFFFFF" },
  scrollContent: { padding: 14, paddingBottom: 28 },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: KKGS_THEME.line,
    backgroundColor: KKGS_THEME.surface,
    paddingHorizontal: 6,
    paddingVertical: 6,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    borderRadius: 10,
  },
  tabBtnActive: { backgroundColor: KKGS_THEME.pine },
  tabText: { fontSize: 11, fontWeight: "800", color: KKGS_THEME.inkSecondary },
  tabTextActive: { color: "#FFFFFF" },
});
