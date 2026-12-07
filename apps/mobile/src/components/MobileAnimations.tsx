import React, { useEffect, useRef, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, Vibration, View } from "react-native";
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

export function NativeShutterRollup({ label = "COUNTER OPEN" }: { label?: string }) {
  const heightAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.timing(heightAnim, {
      toValue: 0,
      duration: 650,
      useNativeDriver: true,
    }).start();
  }, [heightAnim]);
  const translateY = heightAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-34, 0],
  });
  return (
    <View style={styles.shutterWrap}>
      <Text style={styles.shutterLabel}>{label}</Text>
      <Animated.View
        pointerEvents="none"
        style={[styles.shutterSlats, { transform: [{ translateY }], opacity: heightAnim }]}
      />
    </View>
  );
}

export function NativeBarcodeLaser({ active = true }: { active?: boolean }) {
  const scanX = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!active) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scanX, { toValue: 1, duration: 1100, useNativeDriver: true }),
        Animated.timing(scanX, { toValue: 0, duration: 1100, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [active, scanX]);
  const translateX = scanX.interpolate({ inputRange: [0, 1], outputRange: [0, 210] });
  return (
    <View style={styles.laserTrack}>
      <Animated.View style={[styles.laserBeam, { transform: [{ translateX }] }]} />
    </View>
  );
}

export function NativeCashDrawerCoinCascade({ triggerKey }: { triggerKey: string | number }) {
  const drop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    drop.setValue(0);
    Animated.timing(drop, { toValue: 1, duration: 800, useNativeDriver: true }).start();
  }, [drop, triggerKey]);
  const translateY = drop.interpolate({ inputRange: [0, 1], outputRange: [-12, 6] });
  const opacity = drop.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0] });
  return (
    <Animated.View style={[styles.coinRow, { transform: [{ translateY }], opacity }]}>
      <Text style={styles.coinText}>Rs · Rs · Rs</Text>
    </Animated.View>
  );
}

export function NativeRiderRouteBreadcrumb({
  status,
}: {
  status: "NEW" | "CONFIRMED" | "PACKING" | "READY" | "OUT_FOR_DELIVERY" | "DELIVERED" | "COMPLETED" | "CANCELLED";
}) {
  const step =
    status === "DELIVERED" || status === "COMPLETED"
      ? 2
      : status === "OUT_FOR_DELIVERY"
      ? 1
      : 0;
  const pulse = useRef(new Animated.Value(0.6)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.6, duration: 600, useNativeDriver: true }),
      ])
    ).start();
  }, [pulse]);

  return (
    <View style={styles.routeRow}>
      {["Shop", "Mohalla", "Doorstep"].map((lbl, idx) => (
        <View key={lbl} style={styles.routeNode}>
          <Animated.View
            style={[
              styles.routeDot,
              idx <= step ? styles.routeDotActive : styles.routeDotIdle,
              idx === step ? { opacity: pulse } : null,
            ]}
          />
          <Text style={idx <= step ? styles.routeLabelActive : styles.routeLabelIdle}>
            {lbl}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function NativeAnimatedMoney({
  valuePaisa,
  style,
}: {
  valuePaisa: number;
  style?: object;
}) {
  const [shown, setShown] = useState(valuePaisa);
  useEffect(() => {
    const start = shown;
    const diff = valuePaisa - start;
    if (diff === 0) return;
    let frame = 0;
    const totalFrames = 10;
    const id = setInterval(() => {
      frame += 1;
      setShown(Math.round(start + (diff * frame) / totalFrames));
      if (frame >= totalFrames) clearInterval(id);
    }, 24);
    return () => clearInterval(id);
  }, [valuePaisa]);
  const rs = Math.round(shown / 100).toLocaleString("en-PK");
  return <Text style={style}>Rs {rs}</Text>;
}

export function NativeConfirmHoldButton({
  label,
  onConfirmed,
}: {
  label: string;
  onConfirmed: () => void;
}) {
  const progress = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startHold = () => {
    progress.setValue(0);
    Animated.timing(progress, { toValue: 1, duration: 650, useNativeDriver: false }).start();
    timerRef.current = setTimeout(() => {
      Vibration.vibrate(30);
      onConfirmed();
    }, 650);
  };

  const cancelHold = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    progress.stopAnimation();
    progress.setValue(0);
  };

  const width = progress.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });

  return (
    <Pressable
      onPressIn={startHold}
      onPressOut={cancelHold}
      style={styles.holdBtn}
    >
      <Animated.View style={[styles.holdFill, { width }]} />
      <Text style={styles.holdText}>{label} (Hold)</Text>
    </Pressable>
  );
}

export function NativeLowStockPulse({ label = "LOW STOCK" }: { label?: string }) {
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.45, duration: 650, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 650, useNativeDriver: true }),
      ])
    ).start();
  }, [opacity]);
  return (
    <Animated.View style={[styles.lowBadge, { opacity }]}>
      <Text style={styles.lowBadgeText}>{label}</Text>
    </Animated.View>
  );
}

export function NativeParchiSlip({ children }: { children: React.ReactNode }) {
  const slide = useRef(new Animated.Value(-8)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.spring(slide, { toValue: 0, friction: 7, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }),
    ]).start();
  }, [opacity, slide]);
  return (
    <Animated.View style={[styles.parchiSlip, { opacity, transform: [{ translateY: slide }] }]}>
      {children}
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
  shutterWrap: {
    overflow: "hidden",
    backgroundColor: "#E8F5EE",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: KKGS_THEME.emerald,
  },
  shutterLabel: { fontSize: 11, fontWeight: "900", color: KKGS_THEME.pine, letterSpacing: 1 },
  shutterSlats: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: KKGS_THEME.pine,
  },
  laserTrack: {
    height: 3,
    backgroundColor: KKGS_THEME.mutedBg,
    borderRadius: 99,
    overflow: "hidden",
    marginTop: 6,
  },
  laserBeam: {
    width: 60,
    height: 3,
    backgroundColor: KKGS_THEME.danger,
    borderRadius: 99,
  },
  coinRow: { alignItems: "center", paddingVertical: 2 },
  coinText: { fontSize: 12, fontWeight: "900", color: KKGS_THEME.brass },
  routeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
    paddingHorizontal: 4,
  },
  routeNode: { alignItems: "center", gap: 3 },
  routeDot: { width: 10, height: 10, borderRadius: 99 },
  routeDotActive: { backgroundColor: KKGS_THEME.emerald },
  routeDotIdle: { backgroundColor: KKGS_THEME.line },
  routeLabelActive: { fontSize: 10, fontWeight: "800", color: KKGS_THEME.pine },
  routeLabelIdle: { fontSize: 10, color: KKGS_THEME.inkMuted },
  holdBtn: {
    overflow: "hidden",
    backgroundColor: KKGS_THEME.pine,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  holdFill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: KKGS_THEME.emerald,
  },
  holdText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  lowBadge: {
    backgroundColor: "#FDF6E7",
    borderColor: KKGS_THEME.brass,
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    alignSelf: "flex-start",
    marginTop: 2,
  },
  lowBadgeText: { fontSize: 9, fontWeight: "900", color: "#92400E" },
  parchiSlip: {
    marginTop: 10,
    backgroundColor: "#FFFDF7",
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: KKGS_THEME.brass,
    padding: 10,
  },
});
