import React, { useState } from "react";
import { Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { formatPkr, paisa } from "@dukaan/domain";
import { NativeThermalReceiptFeed } from "./MobileAnimations";
import { usePortal } from "../services/store";
import { s } from "../styles/shared";
import { KKGS_THEME } from "../theme";
import type { OrderStatusType } from "../types/portal";

const ORDER_STEPS: OrderStatusType[] = [
  "NEW",
  "CONFIRMED",
  "PACKING",
  "READY",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "COMPLETED",
];

export function PortalModals() {
  const {
    receiptOrder,
    setReceiptOrder,
    trackingOrder,
    setTrackingOrder,
    showNotifications,
    setShowNotifications,
    notifications,
    markAllNotificationsRead,
    showAiCopilot,
    setShowAiCopilot,
    aiMessages,
    sendAiMessage,
    aiLoading,
    settings,
  } = usePortal();

  const [aiInput, setAiInput] = useState("");

  return (
    <>
      {/* Digital Receipt Modal (/r/[token]) */}
      <Modal visible={Boolean(receiptOrder)} animationType="slide" transparent>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "center", padding: 16 }}>
          <View style={s.card}>
            <Text style={s.cardTitle}>KKGS Digital Receipt</Text>
            {receiptOrder ? (
              <NativeThermalReceiptFeed>
                <ScrollView style={{ maxHeight: 400 }}>
                <Text style={s.itemSub}>{settings.shopName}</Text>
                <Text style={s.muted}>Token: {receiptOrder.receiptToken} · #{receiptOrder.code}</Text>
                <Text style={[s.itemSub, { marginTop: 6 }]}>
                  Customer: {receiptOrder.customerName} ({receiptOrder.customerPhone})
                </Text>
                <View style={{ marginTop: 10 }}>
                  {receiptOrder.items.map((line, idx) => (
                    <View key={`${line.itemId}-${idx}`} style={s.listRow}>
                      <Text style={s.itemSub}>
                        {line.qty}x {line.name}
                      </Text>
                      <Text style={s.itemTitle}>
                        {formatPkr(paisa(line.lineTotalPaisa))}
                      </Text>
                    </View>
                  ))}
                </View>
                <View style={[s.listRow, { marginTop: 6 }]}>
                  <Text style={s.itemTitle}>Net Total</Text>
                  <Text style={s.kpiValue}>
                    {formatPkr(paisa(receiptOrder.totalPaisa))}
                  </Text>
                </View>
                <Text style={s.itemSub}>
                  Payment: {receiptOrder.paymentMethod} · {receiptOrder.paymentStatus}
                </Text>
                {receiptOrder.txRef ? (
                  <Text style={s.muted}>TID/Ref: {receiptOrder.txRef}</Text>
                ) : null}
                </ScrollView>
              </NativeThermalReceiptFeed>
            ) : null}
            <Pressable
              style={[s.primaryBtn, { marginTop: 12 }]}
              onPress={() => setReceiptOrder(null)}
            >
              <Text style={s.primaryBtnText}>Close Receipt</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Order Tracking Modal (/s/[slug]/track/[code]) */}
      <Modal visible={Boolean(trackingOrder)} animationType="slide" transparent>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "center", padding: 16 }}>
          <View style={s.card}>
            <Text style={s.cardTitle}>
              Order Tracking #{trackingOrder?.code}
            </Text>
            {trackingOrder ? (
              <View style={{ gap: 6, marginTop: 8 }}>
                <Text style={s.itemSub}>
                  Status: {trackingOrder.status} · Payment: {trackingOrder.paymentStatus}
                </Text>
                {trackingOrder.shelfBin ? (
                  <Text style={s.muted}>Shelf Bin: {trackingOrder.shelfBin}</Text>
                ) : null}
                {trackingOrder.riderName ? (
                  <Text style={s.muted}>Rider: {trackingOrder.riderName}</Text>
                ) : null}
                <View style={{ marginTop: 8, gap: 6 }}>
                  {ORDER_STEPS.map((step) => {
                    const currentIdx = ORDER_STEPS.indexOf(trackingOrder.status);
                    const stepIdx = ORDER_STEPS.indexOf(step);
                    const done = stepIdx <= currentIdx;
                    return (
                      <View key={step} style={s.rowGap}>
                        <View
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: 99,
                            backgroundColor: done ? KKGS_THEME.emerald : KKGS_THEME.line,
                          }}
                        />
                        <Text style={done ? s.itemTitle : s.muted}>{step}</Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            ) : null}
            <Pressable
              style={[s.primaryBtn, { marginTop: 14 }]}
              onPress={() => setTrackingOrder(null)}
            >
              <Text style={s.primaryBtnText}>Close Tracker</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Notification Center Modal */}
      <Modal visible={showNotifications} animationType="slide" transparent>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" }}>
          <View style={[s.card, { borderBottomLeftRadius: 0, borderBottomRightRadius: 0, maxHeight: "75%" }]}>
            <View style={s.rowBetween}>
              <Text style={s.cardTitle}>Notification Center</Text>
              <Pressable onPress={markAllNotificationsRead}>
                <Text style={s.successText}>Mark all read</Text>
              </Pressable>
            </View>
            <ScrollView style={{ marginTop: 8 }}>
              {notifications.map((n) => (
                <View key={n.id} style={s.listRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.itemTitle}>
                      {!n.read ? "● " : ""}
                      {n.title}
                    </Text>
                    <Text style={s.itemSub}>{n.body}</Text>
                  </View>
                  <View style={s.badge}>
                    <Text style={s.badgeText}>{n.category}</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
            <Pressable
              style={[s.primaryBtn, { marginTop: 10 }]}
              onPress={() => setShowNotifications(false)}
            >
              <Text style={s.primaryBtnText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* AI Copilot Drawer Modal */}
      <Modal visible={showAiCopilot} animationType="slide" transparent>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" }}>
          <View style={[s.card, { borderBottomLeftRadius: 0, borderBottomRightRadius: 0, maxHeight: "82%" }]}>
            <View style={s.rowBetween}>
              <Text style={s.cardTitle}>KKGS AI Copilot</Text>
              <Pressable onPress={() => setShowAiCopilot(false)}>
                <Text style={s.dangerText}>Close</Text>
              </Pressable>
            </View>
            <ScrollView style={{ maxHeight: 320, marginVertical: 8 }}>
              <View style={{ gap: 8 }}>
                {aiMessages.map((m) => (
                  <View
                    key={m.id}
                    style={{
                      alignSelf: m.sender === "USER" ? "flex-end" : "flex-start",
                      backgroundColor:
                        m.sender === "USER" ? KKGS_THEME.pine : KKGS_THEME.mutedBg,
                      borderRadius: 12,
                      padding: 10,
                      maxWidth: "85%",
                    }}
                  >
                    <Text
                      style={{
                        color: m.sender === "USER" ? "#FFFFFF" : KKGS_THEME.ink,
                        fontSize: 12,
                      }}
                    >
                      {m.text}
                    </Text>
                  </View>
                ))}
              </View>
            </ScrollView>
            <View style={s.rowGap}>
              <TextInput
                value={aiInput}
                onChangeText={setAiInput}
                placeholder="Ask about sales, low stock, khata..."
                placeholderTextColor={KKGS_THEME.inkMuted}
                style={[s.input, { flex: 1 }]}
              />
              <Pressable
                style={s.primaryBtn}
                disabled={aiLoading}
                onPress={async () => {
                  if (!aiInput.trim()) return;
                  const txt = aiInput.trim();
                  setAiInput("");
                  await sendAiMessage(txt);
                }}
              >
                <Text style={s.primaryBtnText}>{aiLoading ? "..." : "Ask"}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
