import React, { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { formatPkr, paisa } from "@dukaan/domain";
import {
  NativeConfirmHoldButton,
  NativeRiderRouteBreadcrumb,
  NativeSwipeToDeliver,
} from "../components/MobileAnimations";
import { usePortal } from "../services/store";
import { s } from "../styles/shared";
import { KKGS_THEME } from "../theme";

type OpsTab = "ORDERS" | "PACK" | "RIDER";

export function OpsScreen() {
  const {
    orders,
    verifyManualPayment,
    updateOrderStatus,
    setReceiptOrder,
    setTrackingOrder,
    userName,
  } = usePortal();

  const [tab, setTab] = useState<OpsTab>("ORDERS");
  const [shelfBin, setShelfBin] = useState("Shelf B2");

  const packOrders = orders.filter(
    (o) => o.status === "NEW" || o.status === "CONFIRMED" || o.status === "PACKING"
  );
  const riderOrders = orders.filter(
    (o) => o.status === "READY" || o.status === "OUT_FOR_DELIVERY"
  );

  return (
    <View style={s.stack}>
      <View style={s.wrapRow}>
        {(["ORDERS", "PACK", "RIDER"] as OpsTab[]).map((t) => (
          <Pressable
            key={t}
            onPress={() => setTab(t)}
            style={[s.pillBtn, tab === t && s.pillBtnActive]}
          >
            <Text style={[s.pillText, tab === t && s.pillTextActive]}>
              {t === "ORDERS"
                ? `Orders (${orders.length})`
                : t === "PACK"
                ? `Pack (${packOrders.length})`
                : `Rider (${riderOrders.length})`}
            </Text>
          </Pressable>
        ))}
      </View>

      {tab === "ORDERS" ? (
        <View style={s.stack}>
          {orders.map((o) => (
            <View key={o.id} style={s.card}>
              <View style={s.rowBetween}>
                <Text style={s.cardTitle}>
                  #{o.code} · {o.customerName}
                </Text>
                <View style={s.badge}>
                  <Text style={s.badgeText}>{o.status}</Text>
                </View>
              </View>
              <Text style={s.itemSub}>
                {formatPkr(paisa(o.totalPaisa))} · {o.paymentMethod} ({o.paymentStatus})
              </Text>
              {o.txRef ? <Text style={s.muted}>TID/Ref: {o.txRef}</Text> : null}
              {o.receiptUrl ? (
                <Text style={s.successText}>
                  Receipt Uploaded ({o.receiptUrl}) · Pending Manual Verify
                </Text>
              ) : null}
              <View style={[s.wrapRow, { marginTop: 10 }]}>
                {o.paymentStatus === "PENDING_MANUAL" ? (
                  <NativeConfirmHoldButton
                    label="Verify Manual Payment"
                    onConfirmed={() => verifyManualPayment(o.id)}
                  />
                ) : null}
                <Pressable
                  style={s.pillBtn}
                  onPress={() => setTrackingOrder(o)}
                >
                  <Text style={s.pillText}>Track</Text>
                </Pressable>
                <Pressable
                  style={s.pillBtn}
                  onPress={() => setReceiptOrder(o)}
                >
                  <Text style={s.pillText}>Receipt</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      ) : null}

      {tab === "PACK" ? (
        <View style={s.stack}>
          <View style={s.card}>
            <Text style={s.cardTitle}>Packing Station (/pack)</Text>
            <TextInput
              value={shelfBin}
              onChangeText={setShelfBin}
              placeholder="Default Shelf Bin (e.g. Shelf B2)"
              placeholderTextColor={KKGS_THEME.inkMuted}
              style={[s.input, { marginTop: 6 }]}
            />
          </View>
          {packOrders.map((o) => (
            <View key={o.id} style={s.card}>
              <Text style={s.cardTitle}>
                #{o.code} · {o.items.length} items
              </Text>
              {o.items.map((it, idx) => (
                <Text key={`${it.itemId}-${idx}`} style={s.itemSub}>
                  • {it.qty}x {it.name}
                </Text>
              ))}
              <View style={[s.rowGap, { marginTop: 10 }]}>
                {o.status !== "PACKING" ? (
                  <Pressable
                    style={[s.primaryBtn, { flex: 1 }]}
                    onPress={() =>
                      updateOrderStatus(o.id, "PACKING", {
                        packedBy: userName,
                        shelfBin,
                      })
                    }
                  >
                    <Text style={s.primaryBtnText}>Start Packing</Text>
                  </Pressable>
                ) : null}
                <Pressable
                  style={[s.emeraldBtn, { flex: 1 }]}
                  onPress={() =>
                    updateOrderStatus(o.id, "READY", {
                      packedBy: userName,
                      shelfBin,
                    })
                  }
                >
                  <Text style={s.primaryBtnText}>Mark Ready ({shelfBin})</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      ) : null}

      {tab === "RIDER" ? (
        <View style={s.stack}>
          <View style={s.card}>
            <Text style={s.cardTitle}>Rider Dispatch &amp; COD (/rider)</Text>
            <Text style={s.itemSub}>
              Claim ready parcels and collect Cash on Delivery.
            </Text>
          </View>
          {riderOrders.map((o) => (
            <View key={o.id} style={s.card}>
              <Text style={s.cardTitle}>
                #{o.code} · {o.customerName}
              </Text>
              <Text style={s.itemSub}>
                {o.address} · {o.customerPhone}
              </Text>
              <Text style={s.itemTitle}>
                {o.paymentMethod === "COD"
                  ? `Collect COD: ${formatPkr(paisa(o.totalPaisa))}`
                  : `Prepaid / ${o.paymentMethod}`}
              </Text>
              <NativeRiderRouteBreadcrumb status={o.status} />
              <View style={[s.rowGap, { marginTop: 10 }]}>
                {o.status === "READY" ? (
                  <Pressable
                    style={[s.primaryBtn, { flex: 1 }]}
                    onPress={() =>
                      updateOrderStatus(o.id, "OUT_FOR_DELIVERY", {
                        riderName: userName,
                      })
                    }
                  >
                    <Text style={s.primaryBtnText}>Pick Up &amp; Dispatch</Text>
                  </Pressable>
                ) : (
                  <NativeSwipeToDeliver
                    label={
                      o.paymentMethod === "COD"
                        ? "Swipe to Deliver & Collect COD"
                        : "Swipe to Mark Delivered"
                    }
                    onConfirm={() =>
                      updateOrderStatus(o.id, "DELIVERED", {
                        riderName: userName,
                        collectCod: o.paymentMethod === "COD",
                      })
                    }
                  />
                )}
              </View>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
