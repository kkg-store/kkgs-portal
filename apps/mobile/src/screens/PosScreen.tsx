import React, { useMemo, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import type { PaymentMethodType } from "@dukaan/contracts";
import { formatPkr, paisa } from "@dukaan/domain";
import {
  NativeAnimatedMoney,
  NativeBarcodeLaser,
  NativeCashDrawerCoinCascade,
  NativeChangeDueFan,
  NativePinShakeDots,
  NativeShutterRollup,
} from "../components/MobileAnimations";
import { usePortal } from "../services/store";
import { s } from "../styles/shared";
import { KKGS_THEME } from "../theme";

type PosSubTab = "CHECKOUT" | "BOARD" | "DRAWER" | "QUEUE";

export function PosScreen() {
  const {
    catalog,
    cart,
    addToCart,
    setCartQty,
    clearCart,
    placeOrder,
    orders,
    shift,
    closeAndReopenShift,
    syncQueue,
    flushSyncQueue,
    counterLocked,
    lockCounter,
    unlockCounter,
    setReceiptOrder,
    khataParties,
  } = usePortal();

  const [subTab, setSubTab] = useState<PosSubTab>("CHECKOUT");
  const [skuSearch, setSkuSearch] = useState("");
  const [cashTenderedRs, setCashTenderedRs] = useState("");
  const [posMethod, setPosMethod] = useState<PaymentMethodType>("PICKUP_IN_SHOP");
  const [selectedPartyId, setSelectedPartyId] = useState(khataParties[0]?.id ?? "party-1");
  const [pinInput, setPinInput] = useState("");
  const [pinErrorKey, setPinErrorKey] = useState(0);
  const [pinError, setPinError] = useState(false);
  const [newFloatRs, setNewFloatRs] = useState("5000");

  const subtotalPaisa = useMemo(
    () =>
      Object.entries(cart).reduce((sum, [id, qty]) => {
        const item = catalog.find((c) => c.id === id);
        return sum + (item ? item.unitPricePaisa * qty : 0);
      }, 0),
    [cart, catalog]
  );

  const cashTenderedPaisa = Math.round((Number(cashTenderedRs) || 0) * 100);
  const changeDuePaisa =
    cashTenderedPaisa > subtotalPaisa ? cashTenderedPaisa - subtotalPaisa : 0;

  if (counterLocked) {
    return (
      <View style={s.card}>
        <Text style={s.cardTitle}>Counter Lock Screen (/counter/lock)</Text>
        <Text style={s.itemSub}>
          Enter staff PIN to unlock POS (e.g. 1111 Owner, 3333 Cashier, or 0000).
        </Text>
        <TextInput
          value={pinInput}
          onChangeText={(t) => {
            setPinInput(t);
            setPinError(false);
          }}
          placeholder="4-digit PIN"
          placeholderTextColor={KKGS_THEME.inkMuted}
          keyboardType="number-pad"
          secureTextEntry
          style={[s.input, { marginTop: 10 }]}
        />
        <NativePinShakeDots length={pinInput.length} errorKey={pinErrorKey} />
        {pinError ? (
          <Text style={[s.dangerText, { marginTop: 6 }]}>Invalid PIN</Text>
        ) : null}
        <Pressable
          style={[s.primaryBtn, { marginTop: 10 }]}
          onPress={() => {
            const ok = unlockCounter(pinInput.trim());
            if (!ok) {
              setPinError(true);
              setPinErrorKey((k) => k + 1);
            } else {
              setPinInput("");
            }
          }}
        >
          <Text style={s.primaryBtnText}>Unlock Counter POS</Text>
        </Pressable>
      </View>
    );
  }

  const filtered = catalog.filter((i) => {
    const q = skuSearch.trim().toLowerCase();
    if (!q) return true;
    return i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q);
  });

  return (
    <View style={s.stack}>
      {/* Sub-navigation + Lock button */}
      <View style={[s.rowBetween, { flexWrap: "wrap" }]}>
        <View style={s.wrapRow}>
          {(["CHECKOUT", "BOARD", "DRAWER", "QUEUE"] as PosSubTab[]).map((t) => (
            <Pressable
              key={t}
              onPress={() => setSubTab(t)}
              style={[s.pillBtn, subTab === t && s.pillBtnActive]}
            >
              <Text style={[s.pillText, subTab === t && s.pillTextActive]}>
                {t}
              </Text>
            </Pressable>
          ))}
        </View>
        <Pressable style={s.pillBtnWarn} onPress={lockCounter}>
          <Text style={s.pillText}>Lock PIN</Text>
        </Pressable>
      </View>

      {subTab === "CHECKOUT" ? (
        <View style={s.stack}>
          <View style={s.card}>
            <View style={s.rowBetween}>
              <Text style={s.cardTitle}>Counter POS (/counter)</Text>
              <NativeShutterRollup label="COUNTER OPEN" />
            </View>
            <TextInput
              value={skuSearch}
              onChangeText={setSkuSearch}
              placeholder="Scan SKU or search item..."
              placeholderTextColor={KKGS_THEME.inkMuted}
              style={[s.input, { marginTop: 6 }]}
            />
            <NativeBarcodeLaser active={Boolean(skuSearch.trim())} />
            {filtered.slice(0, 6).map((item) => (
              <View key={item.id} style={s.listRow}>
                <View style={{ flex: 1 }}>
                  <Text style={s.itemTitle}>{item.name}</Text>
                  <Text style={s.muted}>
                    {item.sku} · {formatPkr(paisa(item.unitPricePaisa))}
                  </Text>
                </View>
                <Pressable
                  style={s.pillBtnActive}
                  onPress={() => addToCart(item.id, 1)}
                >
                  <Text style={s.pillTextActive}>
                    + Add {cart[item.id] ? `(${cart[item.id]})` : ""}
                  </Text>
                </Pressable>
              </View>
            ))}
          </View>

          <View style={s.card}>
            <View style={s.rowBetween}>
              <Text style={s.cardTitle}>
                Bill Total: {formatPkr(paisa(subtotalPaisa))}
              </Text>
              {subtotalPaisa > 0 ? (
                <Pressable onPress={clearCart}>
                  <Text style={s.dangerText}>Clear</Text>
                </Pressable>
              ) : null}
            </View>

            {Object.entries(cart).map(([id, qty]) => {
              const item = catalog.find((c) => c.id === id);
              if (!item) return null;
              return (
                <View key={id} style={s.listRow}>
                  <Text style={s.itemSub}>
                    {qty}x {item.name}
                  </Text>
                  <View style={s.rowGap}>
                    <Pressable
                      style={s.pillBtn}
                      onPress={() => setCartQty(id, qty - 1)}
                    >
                      <Text style={s.pillText}>−</Text>
                    </Pressable>
                    <Text style={s.itemTitle}>
                      {formatPkr(paisa(item.unitPricePaisa * qty))}
                    </Text>
                  </View>
                </View>
              );
            })}

            {subtotalPaisa > 0 ? (
              <View style={{ marginTop: 10, gap: 8 }}>
                <View style={s.wrapRow}>
                  {(
                    [
                      "PICKUP_IN_SHOP",
                      "EASYPAISA",
                      "JAZZCASH",
                      "KHATA",
                    ] as PaymentMethodType[]
                  ).map((m) => (
                    <Pressable
                      key={m}
                      onPress={() => setPosMethod(m)}
                      style={[s.pillBtn, posMethod === m && s.pillBtnActive]}
                    >
                      <Text
                        style={[
                          s.pillText,
                          posMethod === m && s.pillTextActive,
                        ]}
                      >
                        {m === "PICKUP_IN_SHOP" ? "CASH" : m}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                {posMethod === "KHATA" ? (
                  <View style={s.wrapRow}>
                    {khataParties.map((p) => (
                      <Pressable
                        key={p.id}
                        onPress={() => setSelectedPartyId(p.id)}
                        style={[
                          s.pillBtn,
                          selectedPartyId === p.id && s.pillBtnActive,
                        ]}
                      >
                        <Text
                          style={[
                            s.pillText,
                            selectedPartyId === p.id && s.pillTextActive,
                          ]}
                        >
                          {p.name}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                ) : (
                  <TextInput
                    value={cashTenderedRs}
                    onChangeText={setCashTenderedRs}
                    placeholder="Cash Tendered (Rs)"
                    placeholderTextColor={KKGS_THEME.inkMuted}
                    keyboardType="numeric"
                    style={s.input}
                  />
                )}

                {changeDuePaisa > 0 ? (
                  <View>
                    <Text style={s.successText}>
                      Change Due: {formatPkr(paisa(changeDuePaisa))}
                    </Text>
                    <NativeChangeDueFan changePaisa={changeDuePaisa} />
                  </View>
                ) : null}

                <Pressable
                  style={s.emeraldBtn}
                  onPress={async () => {
                    const ord = await placeOrder({
                      channel: "COUNTER",
                      customerName:
                        posMethod === "KHATA"
                          ? khataParties.find((p) => p.id === selectedPartyId)
                              ?.name ?? "Khata Customer"
                          : "Counter Walk-in",
                      customerPhone: "0300-0000000",
                      address: "Counter",
                      paymentMethod: posMethod,
                      cashTenderedPaisa,
                      partyId: selectedPartyId,
                    });
                    setCashTenderedRs("");
                    setReceiptOrder(ord);
                  }}
                >
                  <Text style={s.primaryBtnText}>Complete Sale &amp; Receipt</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        </View>
      ) : null}

      {subTab === "BOARD" ? (
        <View style={s.card}>
          <Text style={s.cardTitle}>Live Order Board (/counter/board)</Text>
          {orders.slice(0, 8).map((o) => (
            <View key={o.id} style={s.listRow}>
              <View>
                <Text style={s.itemTitle}>
                  #{o.code} · {o.customerName}
                </Text>
                <Text style={s.muted}>
                  {o.channel} · {formatPkr(paisa(o.totalPaisa))}
                </Text>
              </View>
              <View style={s.badge}>
                <Text style={s.badgeText}>{o.status}</Text>
              </View>
            </View>
          ))}
        </View>
      ) : null}

      {subTab === "DRAWER" ? (
        <View style={s.card}>
          <Text style={s.cardTitle}>Cash Drawer (/counter/drawer)</Text>
          <Text style={s.muted}>Opened by: {shift.openedBy}</Text>
          <View style={{ marginTop: 10, gap: 6 }}>
            <View style={s.rowBetween}>
              <Text style={s.itemSub}>Opening Float</Text>
              <Text style={s.itemTitle}>
                {formatPkr(paisa(shift.openingFloatPaisa))}
              </Text>
            </View>
            <View style={s.rowBetween}>
              <Text style={s.itemSub}>Cash Sales</Text>
              <Text style={s.successText}>
                +{formatPkr(paisa(shift.cashSalesPaisa))}
              </Text>
            </View>
            <View style={s.rowBetween}>
              <Text style={s.itemSub}>Drawer Expenses</Text>
              <Text style={s.dangerText}>
                −{formatPkr(paisa(shift.expensesPaisa))}
              </Text>
            </View>
            <View style={[s.listRow, { marginTop: 4 }]}>
              <Text style={s.itemTitle}>Expected Cash in Drawer</Text>
              <NativeAnimatedMoney
                valuePaisa={shift.expectedClosingPaisa}
                style={s.kpiValue}
              />
            </View>
            <NativeCashDrawerCoinCascade triggerKey={shift.cashSalesPaisa} />
          </View>
          <View style={[s.rowGap, { marginTop: 12 }]}>
            <TextInput
              value={newFloatRs}
              onChangeText={setNewFloatRs}
              placeholder="Next float Rs"
              keyboardType="numeric"
              style={[s.input, { flex: 1 }]}
            />
            <Pressable
              style={s.primaryBtn}
              onPress={() =>
                closeAndReopenShift(Math.round((Number(newFloatRs) || 5000) * 100))
              }
            >
              <Text style={s.primaryBtnText}>Close &amp; New Shift</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {subTab === "QUEUE" ? (
        <View style={s.card}>
          <View style={s.rowBetween}>
            <Text style={s.cardTitle}>Offline Sync Queue (/counter/queue)</Text>
            <Pressable
              style={s.pillBtnActive}
              onPress={() => void flushSyncQueue()}
            >
              <Text style={s.pillTextActive}>Sync All</Text>
            </Pressable>
          </View>
          {syncQueue.length === 0 ? (
            <Text style={[s.itemSub, { marginTop: 8 }]}>
              All offline operations are synced.
            </Text>
          ) : (
            syncQueue.map((q) => (
              <View key={q.id} style={s.listRow}>
                <View>
                  <Text style={s.itemTitle}>{q.kind}</Text>
                  <Text style={s.muted}>{q.createdAt}</Text>
                </View>
                <View style={s.badge}>
                  <Text style={s.badgeText}>{q.status}</Text>
                </View>
              </View>
            ))
          )}
        </View>
      ) : null}
    </View>
  );
}
