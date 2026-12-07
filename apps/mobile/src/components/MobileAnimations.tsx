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

export function NativeChaiDoodle({ label = "Chai Break · Garam Chai!" }: { label?: string }) {
  const steam = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(steam, { toValue: 1, duration: 1200, useNativeDriver: true }),
        Animated.timing(steam, { toValue: 0, duration: 1200, useNativeDriver: true }),
      ])
    ).start();
  }, [steam]);
  const translateY = steam.interpolate({ inputRange: [0, 1], outputRange: [2, -5] });
  const opacity = steam.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.4, 1, 0.4] });
  return (
    <View style={styles.chaiBox}>
      <Animated.Text style={[styles.chaiSteam, { opacity, transform: [{ translateY }] }]}>
        ~ ~ ~
      </Animated.Text>
      <View style={styles.chaiCup}>
        <Text style={styles.chaiCupText}>CHAI</Text>
      </View>
      <Text style={styles.chaiLabel}>{label}</Text>
    </View>
  );
}

export function NativeMemberCard({
  name,
  role,
  phone,
  khataLabel,
  onOpenKhata,
}: {
  name: string;
  role: string;
  phone: string;
  khataLabel: string;
  onOpenKhata: () => void;
}) {
  const [tapCount, setTapCount] = useState(0);
  const [vipUnlocked, setVipUnlocked] = useState(false);
  const shimmer = useRef(new Animated.Value(1)).current;

  const handleTap = () => {
    Vibration.vibrate(12);
    Animated.sequence([
      Animated.timing(shimmer, { toValue: 0.96, duration: 90, useNativeDriver: true }),
      Animated.spring(shimmer, { toValue: 1, friction: 5, useNativeDriver: true }),
    ]).start();
    const next = tapCount + 1;
    setTapCount(next);
    if (next >= 3 && !vipUnlocked) {
      Vibration.vibrate([0, 30, 60, 40]);
      setVipUnlocked(true);
    }
  };

  return (
    <Pressable onPress={handleTap}>
      <Animated.View style={[styles.memberCard, { transform: [{ scale: shimmer }] }]}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.memberBrand}>KKGS PORTAL · MOHALLA CARD</Text>
            <Text style={styles.memberName}>{name}</Text>
          </View>
          <View style={styles.memberRolePill}>
            <Text style={styles.memberRoleText}>{role}</Text>
          </View>
        </View>
        <View style={[styles.rowBetween, { marginTop: 12 }]}>
          <View>
            <Text style={styles.memberMeta}>ID: KKGS-VIP-4821 · {phone}</Text>
            <Text style={styles.memberKhata}>Khata Balance: {khataLabel}</Text>
          </View>
          <Pressable style={styles.memberKhataBtn} onPress={onOpenKhata}>
            <Text style={styles.memberKhataBtnText}>Open Khata</Text>
          </Pressable>
        </View>
        {vipUnlocked ? (
          <View style={styles.vipBanner}>
            <Text style={styles.vipText}>
              MOHALLA VIP UNLOCKED · Free Dhaniya &amp; Mirchi on Rashan!
            </Text>
          </View>
        ) : (
          <Text style={styles.memberHint}>Tap card 3x for Mohalla VIP surprise</Text>
        )}
      </Animated.View>
    </Pressable>
  );
}

export function NativeOrderCelebration({ code }: { code: string }) {
  const pop = useRef(new Animated.Value(0.8)).current;
  useEffect(() => {
    Animated.spring(pop, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  }, [pop, code]);
  return (
    <Animated.View style={[styles.celebBox, { transform: [{ scale: pop }] }]}>
      <Text style={styles.celebTitle}>Shukriya! Order #{code} Confirmed</Text>
      <Text style={styles.celebSub}>Bismillah · Packing shuru ho gayi hai!</Text>
    </Animated.View>
  );
}

export function NativeCartPop({ count, children }: { count: number; children: React.ReactNode }) {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (count === 0) return;
    scale.setValue(0.88);
    Animated.spring(scale, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }).start();
  }, [count, scale]);
  return <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>;
}

export function NativeCouponTicketPeel({
  code,
  discountLabel,
}: {
  code: string;
  discountLabel: string;
}) {
  const scale = useRef(new Animated.Value(0.9)).current;
  useEffect(() => {
    Animated.spring(scale, { toValue: 1, friction: 5, useNativeDriver: true }).start();
  }, [code, scale]);
  return (
    <Animated.View style={[styles.couponTicket, { transform: [{ scale }] }]}>
      <Text style={styles.couponCode}>VOUCHER · {code.toUpperCase()}</Text>
      <View style={styles.couponBadge}>
        <Text style={styles.couponBadgeText}>{discountLabel}</Text>
      </View>
    </Animated.View>
  );
}

export function NativeRashanThailaMeter({
  filledCount,
  targetCount = 5,
}: {
  filledCount: number;
  targetCount?: number;
}) {
  const pct = Math.min(100, Math.round((filledCount / targetCount) * 100));
  const widthAnim = useRef(new Animated.Value(pct)).current;
  useEffect(() => {
    Animated.timing(widthAnim, {
      toValue: pct,
      duration: 320,
      useNativeDriver: false,
    }).start();
  }, [pct, widthAnim]);
  const width = widthAnim.interpolate({ inputRange: [0, 100], outputRange: ["0%", "100%"] });
  return (
    <View style={{ marginTop: 8 }}>
      <View style={styles.rowBetween}>
        <Text style={styles.meterLabel}>Rashan Thaila Fill</Text>
        <Text style={styles.meterLabel}>{pct}%</Text>
      </View>
      <View style={styles.meterTrack}>
        <Animated.View style={[styles.meterFill, { width }]} />
      </View>
    </View>
  );
}

export function NativeThermalReceiptFeed({ children }: { children: React.ReactNode }) {
  const slide = useRef(new Animated.Value(32)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(slide, { toValue: 0, duration: 380, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 320, useNativeDriver: true }),
    ]).start();
  }, [opacity, slide]);
  return (
    <View style={styles.printerSlot}>
      <Animated.View style={[styles.receiptPaper, { opacity, transform: [{ translateY: slide }] }]}>
        {children}
      </Animated.View>
    </View>
  );
}

export function NativeChangeDueFan({ changePaisa }: { changePaisa: number }) {
  if (changePaisa <= 0) return null;
  const rs = Math.round(changePaisa / 100);
  const notes = [500, 100, 50, 10].filter((n) => rs >= n);
  return (
    <View style={styles.noteRow}>
      {notes.map((n) => (
        <View key={n} style={styles.noteChip}>
          <Text style={styles.noteText}>Rs {n}</Text>
        </View>
      ))}
    </View>
  );
}

export function NativePinShakeDots({
  length,
  errorKey,
}: {
  length: number;
  errorKey: number;
}) {
  const shakeX = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (errorKey === 0) return;
    Animated.sequence([
      Animated.timing(shakeX, { toValue: -8, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: 8, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: -6, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: 0, duration: 55, useNativeDriver: true }),
    ]).start();
  }, [errorKey, shakeX]);
  return (
    <Animated.View style={[styles.pinDotsRow, { transform: [{ translateX: shakeX }] }]}>
      {[0, 1, 2, 3].map((i) => (
        <View
          key={i}
          style={[styles.pinDot, i < length ? styles.pinDotFilled : styles.pinDotEmpty]}
        />
      ))}
    </Animated.View>
  );
}

export function NativeCopyPill({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Pressable
      onPress={() => {
        Vibration.vibrate(12);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      style={styles.copyPill}
    >
      <Text style={styles.copyLabel}>
        {label}: {value}
      </Text>
      <View style={styles.copyBadge}>
        <Text style={styles.copyBadgeText}>{copied ? "Copied ✓" : "Copy"}</Text>
      </View>
    </Pressable>
  );
}

export function NativeSwipeToDeliver({
  label,
  onConfirm,
}: {
  label: string;
  onConfirm: () => void;
}) {
  const [done, setDone] = useState(false);
  const fill = useRef(new Animated.Value(0)).current;
  const trigger = () => {
    if (done) return;
    setDone(true);
    Vibration.vibrate(25);
    Animated.timing(fill, { toValue: 1, duration: 280, useNativeDriver: false }).start(onConfirm);
  };
  const width = fill.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });
  return (
    <Pressable onPress={trigger} style={styles.swipeTrack}>
      <Animated.View style={[styles.swipeFill, { width }]} />
      <Text style={styles.swipeText}>{done ? "Delivered ✓" : `${label} →`}</Text>
    </Pressable>
  );
}

export function NativeTimeGreeting() {
  const hour = new Date().getHours();
  const text =
    hour < 12
      ? "Subah Bakhair · Fresh Atta & Bread"
      : hour < 17
      ? "Dopahar · Mohalla Express Open"
      : hour < 21
      ? "Sham Ki Chai · Live Rashan Deals"
      : "Shab Bakhair · Schedule Tomorrow's Parchi";
  return (
    <View style={styles.greetingPill}>
      <Text style={styles.greetingText}>{text}</Text>
    </View>
  );
}

export function NativeHashChainPulse({ hash }: { hash: string }) {
  const pulse = useRef(new Animated.Value(0.6)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.6, duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, [pulse]);
  return (
    <Animated.View style={[styles.hashPill, { opacity: pulse }]}>
      <Text style={styles.hashText}>⛓ {hash}</Text>
    </Animated.View>
  );
}

export function NativeSkeletonCard() {
  const shimmer = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 0.9, duration: 750, useNativeDriver: true }),
        Animated.timing(shimmer, { toValue: 0.4, duration: 750, useNativeDriver: true }),
      ])
    ).start();
  }, [shimmer]);
  return (
    <Animated.View style={[styles.skelCard, { opacity: shimmer }]}>
      <View style={styles.skelLineLg} />
      <View style={styles.skelLineMd} />
      <View style={styles.skelLineSm} />
    </Animated.View>
  );
}

export function NativeSkeletonList({ rows = 3 }: { rows?: number }) {
  return (
    <View style={{ gap: 10 }}>
      {Array.from({ length: rows }).map((_, i) => (
        <NativeSkeletonCard key={i} />
      ))}
    </View>
  );
}

const PACKSHOT_PALETTE: Record<string, { bg: string; fg: string; badge: string }> = {
  rice: { bg: "#E8F5EE", fg: "#2F7A5C", badge: "BASMATI" },
  sugar: { bg: "#EEF4FA", fg: "#2C5E8A", badge: "SUGAR" },
  oil: { bg: "#FDF6E7", fg: "#D97706", badge: "OIL 1L" },
  atta: { bg: "#F7EFE2", fg: "#8B5A2B", badge: "ATTA" },
  tea: { bg: "#FCECE9", fg: "#B83A2D", badge: "TEA" },
  soap: { bg: "#FCE8EC", fg: "#C0264B", badge: "SOAP" },
  surf: { bg: "#E6F4FA", fg: "#0284C7", badge: "BRITE" },
  dal: { bg: "#FEF3C7", fg: "#B45309", badge: "DAAL" },
  milk: { bg: "#EFF6FF", fg: "#1D4ED8", badge: "MILK" },
  ghee: { bg: "#FFF7ED", fg: "#D94E28", badge: "GHEE" },
};

export function NativeProductThumb({ id, unit }: { id: string; unit: string }) {
  const pal = PACKSHOT_PALETTE[id] ?? { bg: "#F1EADF", fg: "#243B37", badge: "KKGS" };
  return (
    <View style={[styles.thumbBox, { backgroundColor: pal.bg, borderColor: pal.fg }]}>
      <View style={[styles.thumbPack, { backgroundColor: pal.fg }]}>
        <Text style={styles.thumbBadge}>{pal.badge}</Text>
      </View>
      <Text style={[styles.thumbUnit, { color: pal.fg }]}>{unit.toUpperCase()}</Text>
    </View>
  );
}

export function NativeTarazuCartTilt({ count }: { count: number }) {
  const tilt = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (count === 0) return;
    tilt.setValue(-1);
    Animated.sequence([
      Animated.timing(tilt, { toValue: 0.6, duration: 180, useNativeDriver: true }),
      Animated.spring(tilt, { toValue: 0, friction: 4, useNativeDriver: true }),
    ]).start();
  }, [count, tilt]);
  const rotate = tilt.interpolate({ inputRange: [-1, 1], outputRange: ["-14deg", "14deg"] });
  return (
    <Animated.View style={[styles.miniBeam, { transform: [{ rotate }] }]}>
      <View style={styles.miniPan} />
      <View style={styles.miniPan} />
    </Animated.View>
  );
}

export function NativeRupeeCoin3DFlip() {
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 2200, useNativeDriver: true })
    ).start();
  }, [spin]);
  const rotateY = spin.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  return (
    <Animated.View style={[styles.coin3d, { transform: [{ rotateY }] }]}>
      <Text style={styles.coin3dText}>Rs</Text>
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
  chaiBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FDF6E7",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: KKGS_THEME.brass,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chaiSteam: { fontSize: 12, fontWeight: "900", color: KKGS_THEME.brass },
  chaiCup: {
    backgroundColor: KKGS_THEME.pine,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  chaiCupText: { color: "#FFFFFF", fontSize: 9, fontWeight: "900" },
  chaiLabel: { fontSize: 11, fontWeight: "800", color: KKGS_THEME.ink, flex: 1 },
  memberCard: {
    backgroundColor: KKGS_THEME.pine,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.5,
    borderColor: KKGS_THEME.brass,
  },
  memberBrand: { color: "#C8D7D3", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  memberName: { color: "#FFFFFF", fontSize: 18, fontWeight: "900", marginTop: 2 },
  memberRolePill: {
    backgroundColor: KKGS_THEME.brass,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  memberRoleText: { color: "#FFFFFF", fontSize: 10, fontWeight: "900" },
  memberMeta: { color: "#C8D7D3", fontSize: 11 },
  memberKhata: { color: "#FFFFFF", fontSize: 14, fontWeight: "800", marginTop: 2 },
  memberKhataBtn: {
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  memberKhataBtnText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  memberHint: { color: "#9BB2AC", fontSize: 10, marginTop: 10 },
  vipBanner: {
    marginTop: 10,
    backgroundColor: "#FDF6E7",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  vipText: { color: "#7A5B12", fontSize: 11, fontWeight: "900" },
  celebBox: {
    backgroundColor: "#E8F5EE",
    borderColor: KKGS_THEME.emerald,
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
  },
  celebTitle: { color: KKGS_THEME.emerald, fontSize: 14, fontWeight: "900" },
  celebSub: { color: KKGS_THEME.pine, fontSize: 11, fontWeight: "700", marginTop: 2 },
  couponTicket: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: KKGS_THEME.brass,
    backgroundColor: "#FDF6E7",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginTop: 6,
  },
  couponCode: { fontSize: 11, fontWeight: "900", color: "#7A5B12" },
  couponBadge: { backgroundColor: KKGS_THEME.emerald, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  couponBadgeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  meterLabel: { fontSize: 10, fontWeight: "800", color: KKGS_THEME.inkSecondary },
  meterTrack: { height: 7, borderRadius: 99, backgroundColor: KKGS_THEME.mutedBg, overflow: "hidden", marginTop: 4 },
  meterFill: { height: 7, borderRadius: 99, backgroundColor: KKGS_THEME.pine },
  printerSlot: { borderTopWidth: 4, borderTopColor: KKGS_THEME.ink, paddingTop: 4, overflow: "hidden" },
  receiptPaper: { backgroundColor: "#FFFDF9", borderRadius: 12, padding: 8, borderWidth: 1, borderStyle: "dashed", borderColor: KKGS_THEME.line },
  noteRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 },
  noteChip: { backgroundColor: "#FDF6E7", borderWidth: 1, borderColor: KKGS_THEME.brass, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  noteText: { fontSize: 10, fontWeight: "900", color: "#7A5B12" },
  pinDotsRow: { flexDirection: "row", justifyContent: "center", gap: 10, marginTop: 10 },
  pinDot: { width: 12, height: 12, borderRadius: 99, borderWidth: 1.5 },
  pinDotFilled: { backgroundColor: KKGS_THEME.pine, borderColor: KKGS_THEME.pine },
  pinDotEmpty: { backgroundColor: "transparent", borderColor: KKGS_THEME.line },
  copyPill: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderWidth: 1, borderColor: KKGS_THEME.line, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 7, backgroundColor: KKGS_THEME.paper },
  copyLabel: { fontSize: 11, fontWeight: "700", color: KKGS_THEME.ink, flex: 1 },
  copyBadge: { backgroundColor: KKGS_THEME.pine, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 },
  copyBadgeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  swipeTrack: { overflow: "hidden", borderRadius: 12, borderWidth: 1, borderColor: KKGS_THEME.pine, backgroundColor: KKGS_THEME.mutedBg, paddingVertical: 11, alignItems: "center", justifyContent: "center", flex: 1 },
  swipeFill: { ...StyleSheet.absoluteFillObject, backgroundColor: KKGS_THEME.emerald },
  swipeText: { fontSize: 12, fontWeight: "900", color: KKGS_THEME.pine },
  greetingPill: { alignSelf: "flex-start", backgroundColor: "#FDF6E7", borderColor: KKGS_THEME.brass, borderWidth: 1, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  greetingText: { fontSize: 11, fontWeight: "800", color: "#7A5B12" },
  hashPill: { alignSelf: "flex-start", backgroundColor: KKGS_THEME.mutedBg, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, marginTop: 2 },
  hashText: { fontSize: 10, fontWeight: "700", color: KKGS_THEME.pine },
  skelCard: {
    backgroundColor: KKGS_THEME.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: KKGS_THEME.line,
    padding: 14,
    gap: 8,
  },
  skelLineLg: { height: 14, width: "65%", borderRadius: 6, backgroundColor: KKGS_THEME.mutedBg },
  skelLineMd: { height: 10, width: "85%", borderRadius: 6, backgroundColor: KKGS_THEME.mutedBg },
  skelLineSm: { height: 10, width: "45%", borderRadius: 6, backgroundColor: KKGS_THEME.mutedBg },
  thumbBox: {
    width: 54,
    height: 54,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 4,
    marginRight: 10,
  },
  thumbPack: { borderRadius: 6, paddingHorizontal: 5, paddingVertical: 3 },
  thumbBadge: { color: "#FFFFFF", fontSize: 8, fontWeight: "900" },
  thumbUnit: { fontSize: 8, fontWeight: "800", marginTop: 3 },
  miniBeam: {
    width: 24,
    height: 3,
    backgroundColor: "#FFFFFF",
    borderRadius: 2,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  miniPan: { width: 5, height: 5, borderRadius: 99, backgroundColor: KKGS_THEME.brass, marginTop: 4 },
  coin3d: {
    width: 24,
    height: 24,
    borderRadius: 99,
    borderWidth: 1.5,
    borderColor: "#B88B38",
    backgroundColor: "#FDF6E7",
    alignItems: "center",
    justifyContent: "center",
  },
  coin3dText: { fontSize: 9, fontWeight: "900", color: "#7A5B12" },
});
