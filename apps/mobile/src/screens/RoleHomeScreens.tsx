import React from "react";
import { Pressable, Text, View } from "react-native";
import { formatPkr, paisa } from "@dukaan/domain";
import {
  NativeAnimatedMoney,
  NativeConfirmHoldButton,
  NativeLowStockPulse,
  NativeMemberCard,
  NativeTimeGreeting,
} from "../components/MobileAnimations";
import { usePortal } from "../services/store";
import { s } from "../styles/shared";
import { ShopScreen } from "./ShopScreen";

export function CustomerHomeScreen() {
  return <ShopScreen />;
}

export function StaffHomeScreen() {
  const {
    userName,
    userPhone,
    role,
    orders,
    shift,
    setSection,
    lockCounter,
  } = usePortal();

  const packCount = orders.filter(
    (o) => o.status === "NEW" || o.status === "CONFIRMED" || o.status === "PACKING"
  ).length;
  const riderCount = orders.filter(
    (o) => o.status === "READY" || o.status === "OUT_FOR_DELIVERY"
  ).length;

  return (
    <View style={s.stack}>
      <NativeTimeGreeting />
      <NativeMemberCard
        name={userName}
        role={role}
        phone={userPhone}
        khataLabel="Staff Duty Active"
        onOpenKhata={() => setSection("POS")}
      />

      <View style={s.card}>
        <Text style={s.cardTitle}>Staff Shift Station</Text>
        <Text style={s.itemSub}>
          Cash Drawer Expected: {formatPkr(paisa(shift.expectedClosingPaisa))}
        </Text>
        <View style={[s.rowGap, { marginTop: 10 }]}>
          <Pressable
            style={[s.primaryBtn, { flex: 1 }]}
            onPress={() => setSection("POS")}
          >
            <Text style={s.primaryBtnText}>Open Counter POS</Text>
          </Pressable>
          <Pressable
            style={[s.pillBtnWarn, { paddingVertical: 10, paddingHorizontal: 12 }]}
            onPress={lockCounter}
          >
            <Text style={s.pillText}>Lock PIN</Text>
          </Pressable>
        </View>
      </View>

      <View style={s.rowGap}>
        <Pressable
          style={[s.card, { flex: 1 }]}
          onPress={() => setSection("OPS")}
        >
          <Text style={s.muted}>Pack Queue</Text>
          <Text style={s.kpiValue}>{packCount}</Text>
          <Text style={s.successText}>Open /pack →</Text>
        </Pressable>
        <Pressable
          style={[s.card, { flex: 1 }]}
          onPress={() => setSection("OPS")}
        >
          <Text style={s.muted}>Rider Dispatch</Text>
          <Text style={s.kpiValue}>{riderCount}</Text>
          <Text style={s.successText}>Open /rider →</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function AdminManagerHomeScreen() {
  const {
    orders,
    catalog,
    khataParties,
    verifyManualPayment,
    confirmKhataPartialPayment,
    setSection,
    setBackofficeView,
  } = usePortal();

  const pendingPayments = orders.filter((o) => o.paymentStatus === "PENDING_MANUAL");
  const lowStock = catalog.filter((c) => c.stockQty <= c.lowStockThreshold);
  const pendingKhata = khataParties.filter((p) => !p.partialConfirmed);

  return (
    <View style={s.stack}>
      <NativeTimeGreeting />
      <View style={s.card}>
        <Text style={s.cardTitle}>Admin &amp; Manager Command</Text>
        <Text style={s.itemSub}>
          {pendingPayments.length} manual payments · {lowStock.length} low-stock alerts ·{" "}
          {pendingKhata.length} Khata confirmations
        </Text>
      </View>

      {/* Manual Payment Approvals */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Manual Payment Verification</Text>
        {pendingPayments.length === 0 ? (
          <Text style={s.successText}>All Easypaisa / JazzCash / Bank TIDs verified ✓</Text>
        ) : (
          pendingPayments.map((o) => (
            <View key={o.id} style={[s.stack, { marginTop: 8 }]}>
              <Text style={s.itemTitle}>
                #{o.code} · {o.customerName} ({formatPkr(paisa(o.totalPaisa))})
              </Text>
              <Text style={s.muted}>
                {o.paymentMethod} · TID: {o.txRef || "N/A"}
              </Text>
              <NativeConfirmHoldButton
                label="Verify Manual Payment"
                onConfirmed={() => verifyManualPayment(o.id)}
              />
            </View>
          ))
        )}
      </View>

      {/* Low Stock Alerts */}
      <View style={s.card}>
        <View style={s.rowBetween}>
          <Text style={s.cardTitle}>Low Stock Alerts ({lowStock.length})</Text>
          <Pressable
            onPress={() => {
              setBackofficeView("INVENTORY");
              setSection("BACKOFFICE");
            }}
          >
            <Text style={s.successText}>Restock →</Text>
          </Pressable>
        </View>
        {lowStock.map((item) => (
          <View key={item.id} style={s.listRow}>
            <Text style={s.itemTitle}>{item.name}</Text>
            <View style={s.rowGap}>
              <Text style={s.dangerText}>
                {item.stockQty} {item.unit}
              </Text>
              <NativeLowStockPulse />
            </View>
          </View>
        ))}
      </View>

      {/* Khata Partial Payment Approvals */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Khata Partial Approvals</Text>
        {pendingKhata.map((p) => (
          <View key={p.id} style={[s.stack, { marginTop: 8 }]}>
            <Text style={s.itemTitle}>
              {p.name} · {formatPkr(paisa(p.balancePaisa))}
            </Text>
            <NativeConfirmHoldButton
              label="Confirm Partial Payment"
              onConfirmed={() => confirmKhataPartialPayment(p.id)}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

export function OwnerHomeScreen() {
  const {
    orders,
    expenses,
    khataParties,
    shift,
    staff,
    setSection,
    setBackofficeView,
  } = usePortal();

  const totalSalesPaisa = orders.reduce((sum, o) => sum + o.totalPaisa, 0);
  const totalExpensesPaisa = expenses.reduce((sum, e) => sum + e.amountPaisa, 0);
  const totalKhataPaisa = khataParties.reduce((sum, p) => sum + p.balancePaisa, 0);

  return (
    <View style={s.stack}>
      <NativeTimeGreeting />
      <View style={s.card}>
        <Text style={s.cardTitle}>Owner Executive P&amp;L</Text>
        <Text style={s.muted}>Gross Sales ({orders.length} orders)</Text>
        <NativeAnimatedMoney valuePaisa={totalSalesPaisa} style={s.kpiValue} />
        <View style={[s.rowBetween, { marginTop: 8 }]}>
          <Text style={s.itemSub}>
            Expenses: {formatPkr(paisa(totalExpensesPaisa))}
          </Text>
          <Text style={s.successText}>
            Net: {formatPkr(paisa(totalSalesPaisa - totalExpensesPaisa))}
          </Text>
        </View>
      </View>

      <View style={s.rowGap}>
        <Pressable
          style={[s.card, { flex: 1 }]}
          onPress={() => setSection("KHATA")}
        >
          <Text style={s.muted}>Khata Receivable</Text>
          <NativeAnimatedMoney valuePaisa={totalKhataPaisa} style={s.kpiValue} />
        </Pressable>
        <Pressable
          style={[s.card, { flex: 1 }]}
          onPress={() => setSection("POS")}
        >
          <Text style={s.muted}>Cash Drawer</Text>
          <NativeAnimatedMoney
            valuePaisa={shift.expectedClosingPaisa}
            style={s.kpiValue}
          />
        </Pressable>
      </View>

      <View style={s.card}>
        <Text style={s.cardTitle}>Owner Quick Controls ({staff.length} Staff)</Text>
        <View style={[s.wrapRow, { marginTop: 8 }]}>
          {(
            [
              ["FINANCE", "Finance & P&L"],
              ["REPORTS", "Sales Reports"],
              ["STAFF", "Staff & CNIC"],
              ["SETTINGS", "Shop Settings"],
              ["ONBOARDING", "Onboarding"],
            ] as const
          ).map(([view, label]) => (
            <Pressable
              key={view}
              style={s.pillBtnActive}
              onPress={() => {
                setBackofficeView(view);
                setSection("BACKOFFICE");
              }}
            >
              <Text style={s.pillTextActive}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}
