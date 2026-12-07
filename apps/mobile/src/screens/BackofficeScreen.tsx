import React, { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import type { Role } from "@dukaan/contracts";
import { formatPkr, paisa } from "@dukaan/domain";
import {
  NativeAnimatedMoney,
  NativeLowStockPulse,
} from "../components/MobileAnimations";
import { usePortal } from "../services/store";
import { s } from "../styles/shared";
import { KKGS_THEME } from "../theme";
import type { BackofficeSubView, FinanceExpense } from "../types/portal";

const VIEWS: Array<{ key: BackofficeSubView; label: string }> = [
  { key: "DASHBOARD", label: "Dashboard" },
  { key: "CATALOG", label: "Catalog" },
  { key: "INVENTORY", label: "Inventory" },
  { key: "FINANCE", label: "Finance" },
  { key: "REPORTS", label: "Reports" },
  { key: "STAFF", label: "Staff/CNIC" },
  { key: "COMMS", label: "Comms" },
  { key: "SETTINGS", label: "Settings" },
  { key: "ONBOARDING", label: "Onboarding" },
  { key: "ADMIN", label: "Admin" },
  { key: "AUTH", label: "Auth/Me" },
];

export function BackofficeScreen({ onOpenWebView }: { onOpenWebView: () => void }) {
  const {
    backofficeView,
    setBackofficeView,
    orders,
    catalog,
    addCatalogItem,
    adjustStock,
    khataParties,
    expenses,
    addExpense,
    staff,
    comms,
    sendComms,
    settings,
    updateSettings,
    toggleLanguage,
    isOnline,
    checkServerHealth,
    syncQueue,
    role,
    userName,
    userPhone,
    signIn,
    signOut,
  } = usePortal();

  // Catalog form
  const [newName, setNewName] = useState("");
  const [newSku, setNewSku] = useState("");
  const [newPriceRs, setNewPriceRs] = useState("");
  const [newStock, setNewStock] = useState("20");

  // Expense form
  const [expTitle, setExpTitle] = useState("");
  const [expRs, setExpRs] = useState("");

  // Comms form
  const [commsTo, setCommsTo] = useState("");
  const [commsMsg, setCommsMsg] = useState("");

  // Auth form
  const [authName, setAuthName] = useState(userName);
  const [authPhone, setAuthPhone] = useState(userPhone);

  const totalSalesPaisa = orders.reduce((sum, o) => sum + o.totalPaisa, 0);
  const totalExpensesPaisa = expenses.reduce((sum, e) => sum + e.amountPaisa, 0);
  const totalKhataPaisa = khataParties.reduce((sum, p) => sum + p.balancePaisa, 0);
  const lowStockItems = catalog.filter((c) => c.stockQty <= c.lowStockThreshold);
  const pendingManual = orders.filter((o) => o.paymentStatus === "PENDING_MANUAL");

  return (
    <View style={s.stack}>
      <View style={s.wrapRow}>
        {VIEWS.map((v) => (
          <Pressable
            key={v.key}
            onPress={() => setBackofficeView(v.key)}
            style={[s.pillBtn, backofficeView === v.key && s.pillBtnActive]}
          >
            <Text
              style={[
                s.pillText,
                backofficeView === v.key && s.pillTextActive,
              ]}
            >
              {v.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {backofficeView === "DASHBOARD" ? (
        <View style={s.stack}>
          <View style={s.card}>
            <Text style={s.cardTitle}>Backoffice Dashboard (/app)</Text>
            <Text style={s.itemSub}>Total Sales ({orders.length} orders)</Text>
            <NativeAnimatedMoney valuePaisa={totalSalesPaisa} style={s.kpiValue} />
          </View>
          <View style={s.rowGap}>
            <View style={[s.card, { flex: 1 }]}>
              <Text style={s.itemSub}>Pending Verify</Text>
              <Text style={s.kpiValue}>{pendingManual.length}</Text>
            </View>
            <View style={[s.card, { flex: 1 }]}>
              <Text style={s.itemSub}>Low Stock</Text>
              <Text style={s.kpiValue}>{lowStockItems.length}</Text>
            </View>
          </View>
          <View style={s.card}>
            <Text style={s.itemSub}>Khata Receivable</Text>
            <Text style={s.kpiValue}>{formatPkr(paisa(totalKhataPaisa))}</Text>
          </View>
        </View>
      ) : null}

      {backofficeView === "CATALOG" ? (
        <View style={s.stack}>
          <View style={s.card}>
            <Text style={s.cardTitle}>Add Catalog Item (/app/catalog)</Text>
            <View style={[s.stack, { marginTop: 6 }]}>
              <TextInput
                value={newName}
                onChangeText={setNewName}
                placeholder="Item Name"
                placeholderTextColor={KKGS_THEME.inkMuted}
                style={s.input}
              />
              <View style={s.rowGap}>
                <TextInput
                  value={newSku}
                  onChangeText={setNewSku}
                  placeholder="SKU (KKGS-011)"
                  placeholderTextColor={KKGS_THEME.inkMuted}
                  style={[s.input, { flex: 1 }]}
                />
                <TextInput
                  value={newPriceRs}
                  onChangeText={setNewPriceRs}
                  placeholder="Price Rs"
                  keyboardType="numeric"
                  placeholderTextColor={KKGS_THEME.inkMuted}
                  style={[s.input, { flex: 1 }]}
                />
                <TextInput
                  value={newStock}
                  onChangeText={setNewStock}
                  placeholder="Stock"
                  keyboardType="numeric"
                  placeholderTextColor={KKGS_THEME.inkMuted}
                  style={[s.input, { width: 70 }]}
                />
              </View>
              <Pressable
                style={s.primaryBtn}
                onPress={() => {
                  const p = Math.round((Number(newPriceRs) || 0) * 100);
                  if (!newName.trim() || p <= 0) return;
                  addCatalogItem({
                    sku: newSku.trim() || `KKGS-${catalog.length + 1}`,
                    name: newName.trim(),
                    nameUr: newName.trim(),
                    category: "General",
                    unitPricePaisa: p,
                    costPricePaisa: Math.round(p * 0.85),
                    unit: "pcs",
                    stockQty: Number(newStock) || 10,
                    lowStockThreshold: 5,
                  });
                  setNewName("");
                  setNewSku("");
                  setNewPriceRs("");
                }}
              >
                <Text style={s.primaryBtnText}>Save Product</Text>
              </Pressable>
            </View>
          </View>
        </View>
      ) : null}

      {backofficeView === "INVENTORY" ? (
        <View style={s.card}>
          <Text style={s.cardTitle}>Inventory &amp; Stock (/app/inventory)</Text>
          {catalog.map((item) => {
            const low = item.stockQty <= item.lowStockThreshold;
            return (
              <View key={item.id} style={s.listRow}>
                <View style={{ flex: 1 }}>
                  <Text style={s.itemTitle}>{item.name}</Text>
                  <Text style={low ? s.dangerText : s.muted}>
                    Stock: {item.stockQty} {item.unit}
                  </Text>
                  {low ? <NativeLowStockPulse /> : null}
                </View>
                <View style={s.rowGap}>
                  <Pressable
                    style={s.pillBtn}
                    onPress={() => adjustStock(item.id, -1)}
                  >
                    <Text style={s.pillText}>−1</Text>
                  </Pressable>
                  <Pressable
                    style={s.pillBtnActive}
                    onPress={() => adjustStock(item.id, 10)}
                  >
                    <Text style={s.pillTextActive}>+10</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      ) : null}

      {backofficeView === "FINANCE" ? (
        <View style={s.stack}>
          <View style={s.card}>
            <Text style={s.cardTitle}>Finance &amp; P&amp;L (/app/finance)</Text>
            <View style={s.rowBetween}>
              <Text style={s.itemSub}>Gross Sales</Text>
              <Text style={s.successText}>{formatPkr(paisa(totalSalesPaisa))}</Text>
            </View>
            <View style={s.rowBetween}>
              <Text style={s.itemSub}>Expenses</Text>
              <Text style={s.dangerText}>−{formatPkr(paisa(totalExpensesPaisa))}</Text>
            </View>
            <View style={s.listRow}>
              <Text style={s.itemTitle}>Net Cash Position</Text>
              <Text style={s.kpiValue}>
                {formatPkr(paisa(totalSalesPaisa - totalExpensesPaisa))}
              </Text>
            </View>
          </View>
          <View style={s.card}>
            <Text style={s.cardTitle}>Record Expense</Text>
            <View style={[s.stack, { marginTop: 6 }]}>
              <TextInput
                value={expTitle}
                onChangeText={setExpTitle}
                placeholder="Expense title"
                placeholderTextColor={KKGS_THEME.inkMuted}
                style={s.input}
              />
              <TextInput
                value={expRs}
                onChangeText={setExpRs}
                placeholder="Amount Rs"
                keyboardType="numeric"
                placeholderTextColor={KKGS_THEME.inkMuted}
                style={s.input}
              />
              <Pressable
                style={s.primaryBtn}
                onPress={() => {
                  const amt = Math.round((Number(expRs) || 0) * 100);
                  if (!expTitle.trim() || amt <= 0) return;
                  addExpense(expTitle.trim(), "OTHER" as FinanceExpense["category"], amt);
                  setExpTitle("");
                  setExpRs("");
                }}
              >
                <Text style={s.primaryBtnText}>Add Expense</Text>
              </Pressable>
            </View>
          </View>
        </View>
      ) : null}

      {backofficeView === "REPORTS" ? (
        <View style={s.card}>
          <Text style={s.cardTitle}>Sales Reports (/app/reports)</Text>
          {(["STOREFRONT", "COUNTER", "WHATSAPP"] as const).map((ch) => {
            const list = orders.filter((o) => o.channel === ch);
            const sum = list.reduce((a, o) => a + o.totalPaisa, 0);
            return (
              <View key={ch} style={s.listRow}>
                <Text style={s.itemTitle}>
                  {ch} ({list.length})
                </Text>
                <Text style={s.itemTitle}>{formatPkr(paisa(sum))}</Text>
              </View>
            );
          })}
        </View>
      ) : null}

      {backofficeView === "STAFF" ? (
        <View style={s.stack}>
          <View style={s.card}>
            <Text style={s.cardTitle}>Staff &amp; CNIC Cards (/app/staff)</Text>
            {staff.map((st) => (
              <View key={st.id} style={s.listRow}>
                <View>
                  <Text style={s.itemTitle}>{st.name}</Text>
                  <Text style={s.muted}>
                    {st.badgeCode} · CNIC ****-{st.cnicLast4} · PIN {st.pin}
                  </Text>
                </View>
                <View style={s.badge}>
                  <Text style={s.badgeText}>{st.role}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {backofficeView === "COMMS" ? (
        <View style={s.stack}>
          <View style={s.card}>
            <Text style={s.cardTitle}>Comms Center (/app/comms)</Text>
            <View style={[s.stack, { marginTop: 6 }]}>
              <TextInput
                value={commsTo}
                onChangeText={setCommsTo}
                placeholder="Recipient phone or email"
                placeholderTextColor={KKGS_THEME.inkMuted}
                style={s.input}
              />
              <TextInput
                value={commsMsg}
                onChangeText={setCommsMsg}
                placeholder="WhatsApp / SMS message..."
                placeholderTextColor={KKGS_THEME.inkMuted}
                style={s.input}
              />
              <Pressable
                style={s.emeraldBtn}
                onPress={() => {
                  if (!commsTo.trim() || !commsMsg.trim()) return;
                  sendComms("WHATSAPP", commsTo.trim(), commsMsg.trim());
                  setCommsMsg("");
                }}
              >
                <Text style={s.primaryBtnText}>Send WhatsApp Alert</Text>
              </Pressable>
            </View>
          </View>
          <View style={s.card}>
            <Text style={s.cardTitle}>Comms Log ({comms.length})</Text>
            {comms.map((c) => (
              <View key={c.id} style={s.listRow}>
                <View style={{ flex: 1 }}>
                  <Text style={s.itemTitle}>
                    {c.channel} → {c.recipient}
                  </Text>
                  <Text style={s.itemSub}>{c.message}</Text>
                </View>
                <View style={s.badge}>
                  <Text style={s.badgeText}>{c.status}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {backofficeView === "SETTINGS" ? (
        <View style={s.card}>
          <Text style={s.cardTitle}>Shop Settings (/app/settings)</Text>
          <View style={[s.stack, { marginTop: 8 }]}>
            <TextInput
              value={settings.shopName}
              onChangeText={(t) => updateSettings({ shopName: t })}
              placeholder="Shop Name"
              style={s.input}
            />
            <TextInput
              value={settings.apiBaseUrl}
              onChangeText={(t) => updateSettings({ apiBaseUrl: t })}
              placeholder="Backend API URL"
              autoCapitalize="none"
              style={s.input}
            />
            <View style={s.rowGap}>
              <Pressable
                style={[s.primaryBtn, { flex: 1 }]}
                onPress={() => void checkServerHealth()}
              >
                <Text style={s.primaryBtnText}>
                  {isOnline ? "Server Online ✓" : "Test Server Sync"}
                </Text>
              </Pressable>
              <Pressable
                style={[s.pillBtn, { flex: 1, alignItems: "center" }]}
                onPress={toggleLanguage}
              >
                <Text style={s.pillText}>
                  Language: {settings.language.toUpperCase()}
                </Text>
              </Pressable>
            </View>
            <Pressable style={s.emeraldBtn} onPress={onOpenWebView}>
              <Text style={s.primaryBtnText}>Open 1:1 WebView Browser</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {backofficeView === "ONBOARDING" ? (
        <View style={s.card}>
          <Text style={s.cardTitle}>Shop Onboarding Wizard (/app/onboarding)</Text>
          <Text style={s.itemSub}>
            Step 1: Shop Identity · Step 2: Manual Payment Accounts · Step 3: Live Sync
          </Text>
          <View style={[s.stack, { marginTop: 10 }]}>
            <TextInput
              value={settings.shopName}
              onChangeText={(t) => updateSettings({ shopName: t })}
              placeholder="Shop Name"
              style={s.input}
            />
            <TextInput
              value={settings.easypaisaNumber}
              onChangeText={(t) => updateSettings({ easypaisaNumber: t })}
              placeholder="Easypaisa Account"
              style={s.input}
            />
            <TextInput
              value={settings.jazzcashNumber}
              onChangeText={(t) => updateSettings({ jazzcashNumber: t })}
              placeholder="JazzCash Account"
              style={s.input}
            />
            <TextInput
              value={settings.bankIban}
              onChangeText={(t) => updateSettings({ bankIban: t })}
              placeholder="Bank IBAN"
              style={s.input}
            />
            <Pressable
              style={s.emeraldBtn}
              onPress={() => {
                updateSettings({ onboardingDone: true });
                setBackofficeView("DASHBOARD");
              }}
            >
              <Text style={s.primaryBtnText}>Complete Onboarding ✓</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {backofficeView === "ADMIN" ? (
        <View style={s.card}>
          <Text style={s.cardTitle}>Super Admin Console (/admin)</Text>
          <Text style={s.itemSub}>
            Shop Slug: {settings.slug} · Pending Sync Queue: {syncQueue.filter((q) => q.status === "PENDING").length}
          </Text>
          <Text style={[s.muted, { marginTop: 6 }]}>
            Easypaisa: {settings.easypaisaNumber} · JazzCash: {settings.jazzcashNumber}
          </Text>
        </View>
      ) : null}

      {backofficeView === "AUTH" ? (
        <View style={s.card}>
          <Text style={s.cardTitle}>Account &amp; Role (/sign-in · /me)</Text>
          <Text style={s.itemSub}>
            Active: {userName} ({role}) · {userPhone}
          </Text>
          <View style={[s.stack, { marginTop: 8 }]}>
            <TextInput
              value={authName}
              onChangeText={setAuthName}
              placeholder="Full Name"
              style={s.input}
            />
            <TextInput
              value={authPhone}
              onChangeText={setAuthPhone}
              placeholder="Phone"
              style={s.input}
            />
            <View style={s.wrapRow}>
              {(
                [
                  "OWNER",
                  "MANAGER",
                  "CASHIER",
                  "PACKER",
                  "RIDER",
                  "ACCOUNTANT",
                  "SUPER_ADMIN",
                  "CUSTOMER",
                ] as Role[]
              ).map((r) => (
                <Pressable
                  key={r}
                  onPress={() => signIn(authName, authPhone, r)}
                  style={[s.pillBtn, role === r && s.pillBtnActive]}
                >
                  <Text style={[s.pillText, role === r && s.pillTextActive]}>
                    {r}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Pressable style={s.dangerBtn} onPress={signOut}>
              <Text style={s.primaryBtnText}>Sign Out to Customer</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}
