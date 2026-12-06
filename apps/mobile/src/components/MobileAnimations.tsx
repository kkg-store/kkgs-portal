import React, { useEffect, useRef, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { KKGS_THEME } from "../theme";

export function NativeTarazuPreloader({ onDone }: { onDone: () => void }) {
  const tilt = useRef(new Animated.Value(-1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(tilt, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(tilt, { toValue: -0.4, duration: 260, useNativeDriver: true }),
      Animated.timing(tilt, { toValue: 0, duration: 240, useNativeDriver: true }),
    ]).start();
    const t = setTimeout(onDone, 950);
    return () => clearTimeout(t);
  }, [onDone, tilt]);

  const rotate = tilt.interpolate({
    inputRange: [-1, 1],
    outputRange: ["-14deg", "14deg"],
  });

  return (
    <Pressable onPress={onDone} style={styles.preloaderBackdrop}>
      <View style={styles.scaleWrap}>
        <Animated.View style={[styles.scaleBeam, { transform: [{ rotate }] }]}>
          <View style={styles.panLeft} />
          <View style={styles.panRight} />
        </Animated.View>
        <View style={styles.scalePillar} />
        <View style={styles.scaleBase} />
      </View>
      <Text style={styles.preloaderTitle}>KKGS PORTAL · 0.00 kg</Text>
      <Text style={styles.preloaderSub}>Tap anywhere to skip</Text>
    </Pressable>
  );
}

export function NativeManualPaymentSequence({
  methodLabel,
  totalLabel,
  txRef,
  isKhata,
}: {
  methodLabel: string;
  totalLabel: string;
  txRef?: string;
  isKhata?: boolean;
}) {
  const pulse = useRef(new Animated.Value(1)).current;
  const [step, setStep] = useState(0);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.45, duration: 750, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 750, useNativeDriver: true }),
      ])
    ).start();
    const t1 = setTimeout(() => setStep(1), 600);
    const t2 = setTimeout(() => setStep(2), 1300);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [pulse]);

  const stages = isKhata
    ? [
        "1. Khata Request Logged",
        "2. Partial Payment Pending",
        "3. Admin / Manager / Owner Confirm",
      ]
    : [
        `1. ${methodLabel} Logged`,
        txRef ? `2. TID/Ref #${txRef} Queued` : "2. Manual Slip/Cash Check",
        "3. Pending Staff Verification",
      ];

  return (
    <View style={styles.verifyCard}>
      <View style={styles.rowBetween}>
        <Text style={styles.verifyTitle}>{methodLabel}</Text>
        <Animated.View style={[styles.manualBadge, { opacity: pulse }]}>
          <Text style={styles.manualBadgeText}>MANUAL VERIFY</Text>
        </Animated.View>
      </View>
      <Text style={styles.verifyAmount}>
        Amount: {totalLabel} {txRef ? `· Ref: ${txRef}` : ""}
      </Text>
      <View style={{ marginTop: 8, gap: 4 }}>
        {stages.map((s, idx) => (
          <View
            key={s}
            style={[
              styles.stagePill,
              idx <= step ? styles.stageActive : styles.stagePending,
            ]}
          >
            <Text
              style={[
                styles.stageText,
                idx <= step && { color: KKGS_THEME.pine, fontWeight: "700" },
              ]}
            >
              {idx <= step ? "✓ " : "○ "}
              {s}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export function NativeOrderTruckSequence({
  orderCode,
  totalLabel,
}: {
  orderCode: string;
  totalLabel: string;
}) {
  const truckX = useRef(new Animated.Value(0)).current;
  const bagScale = useRef(new Animated.Value(0.8)).current;
  const [phase, setPhase] = useState<"PACKING" | "DISPATCHING" | "PLACED">("PACKING");

  useEffect(() => {
    Animated.spring(bagScale, {
      toValue: 1,
      friction: 5,
      useNativeDriver: true,
    }).start();

    const t1 = setTimeout(() => {
      setPhase("DISPATCHING");
      Animated.timing(truckX, {
        toValue: 140,
        duration: 1800,
        useNativeDriver: true,
      }).start();
    }, 1100);

    const t2 = setTimeout(() => setPhase("PLACED"), 3000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [bagScale, truckX, orderCode]);

  return (
    <View style={styles.truckCard}>
      <View style={styles.rowBetween}>
        <Text style={styles.truckHeader}>
          {phase === "PACKING"
            ? "Packing KKGS Thaila..."
            : phase === "DISPATCHING"
            ? "Truck Dispatching to Mohalla..."
            : "Order Placed!"}
        </Text>
        <Text style={styles.orderCode}>#{orderCode}</Text>
      </View>
      <View style={styles.road}>
        <Animated.View style={[styles.bagBox, { transform: [{ scale: bagScale }] }]}>
          <Text style={styles.bagText}>KKGS</Text>
        </Animated.View>
        <Animated.View style={[styles.truckBox, { transform: [{ translateX: truckX }] }]}>
          <Text style={styles.truckEmoji}>🚚</Text>
        </Animated.View>
      </View>
      <Text style={styles.truckSub}>Total: {totalLabel} · Kamran Karyana General Store</Text>
    </View>
  );
}

export function NativeRubberStamp({ label = "WASOOL" }: { label?: string }) {
  const scale = useRef(new Animated.Value(1.8)).current;
  useEffect(() => {
    Animated.spring(scale, {
      toValue: 1,
      friction: 4,
      tension: 120,
      useNativeDriver: true,
    }).start();
  }, [scale, label]);

  return (
    <Animated.View style={[styles.stamp, { transform: [{ scale }, { rotate: "-6deg" }] }]}>
      <Text style={styles.stampText}>{label}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  preloaderBackdrop: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 50,
    backgroundColor: KKGS_THEME.paper,
    alignItems: "center",
    justifyContent: "center",
  },
  scaleWrap: { alignItems: "center", justifyContent: "center", height: 90 },
  scaleBeam: {
    width: 96,
    height: 5,
    backgroundColor: KKGS_THEME.pine,
    borderRadius: 3,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  panLeft: {
    width: 22,
    height: 12,
    backgroundColor: KKGS_THEME.brass,
    borderRadius: 4,
    marginTop: 14,
  },
  panRight: {
    width: 22,
    height: 12,
    backgroundColor: KKGS_THEME.emerald,
    borderRadius: 4,
    marginTop: 14,
  },
  scalePillar: { width: 6, height: 48, backgroundColor: KKGS_THEME.pine },
  scaleBase: { width: 44, height: 6, backgroundColor: KKGS_THEME.pine, borderRadius: 3 },
  preloaderTitle: {
    marginTop: 14,
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 1.5,
    color: KKGS_THEME.pine,
  },
  preloaderSub: { marginTop: 4, fontSize: 11, color: KKGS_THEME.inkMuted },
  verifyCard: {
    backgroundColor: "#FFFDF7",
    borderColor: KKGS_THEME.brass,
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 12,
  },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  verifyTitle: { fontSize: 13, fontWeight: "800", color: KKGS_THEME.ink },
  verifyAmount: { fontSize: 12, fontWeight: "700", color: KKGS_THEME.pine, marginTop: 4 },
  manualBadge: {
    backgroundColor: "#FDF6E7",
    borderColor: KKGS_THEME.brass,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  manualBadgeText: { fontSize: 9, fontWeight: "900", color: "#7A5B12" },
  stagePill: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1 },
  stageActive: { backgroundColor: "#E8F5EE", borderColor: KKGS_THEME.emerald },
  stagePending: { backgroundColor: KKGS_THEME.paper, borderColor: KKGS_THEME.line },
  stageText: { fontSize: 11, color: KKGS_THEME.inkSecondary },
  truckCard: {
    backgroundColor: KKGS_THEME.surface,
    borderColor: KKGS_THEME.emerald,
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 12,
  },
  truckHeader: { fontSize: 13, fontWeight: "800", color: KKGS_THEME.emerald },
  orderCode: { fontSize: 11, fontWeight: "800", color: KKGS_THEME.pine },
  road: {
    marginTop: 10,
    height: 44,
    borderBottomWidth: 2,
    borderStyle: "dashed",
    borderBottomColor: KKGS_THEME.line,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  bagBox: {
    backgroundColor: KKGS_THEME.pine,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: KKGS_THEME.brass,
  },
  bagText: { color: "#FFFFFF", fontSize: 10, fontWeight: "900" },
  truckBox: { paddingHorizontal: 4 },
  truckEmoji: { fontSize: 22 },
  truckSub: { marginTop: 6, fontSize: 11, color: KKGS_THEME.inkSecondary },
  stamp: {
    alignSelf: "flex-start",
    borderWidth: 2.5,
    borderColor: KKGS_THEME.emerald,
    backgroundColor: "#E8F5EE",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  stampText: { color: KKGS_THEME.emerald, fontWeight: "900", fontSize: 11, letterSpacing: 1.5 },
});
