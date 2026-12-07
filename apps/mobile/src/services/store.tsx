import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Vibration } from "react-native";
import type { PaymentMethodType, Role } from "@dukaan/contracts";
import { computePosTotals, formatPkr, paisa } from "@dukaan/domain";
import { portalApi } from "./apiClient";
import { loadPersistedState, savePersistedState } from "./storage";
import {
  INITIAL_CATALOG,
  INITIAL_COMMS,
  INITIAL_EXPENSES,
  INITIAL_KHATA_ENTRIES,
  INITIAL_KHATA_PARTIES,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_SETTINGS,
  INITIAL_SHIFT,
  INITIAL_STAFF,
} from "./seedData";
import type {
  AiChatMessage,
  AppSection,
  BackofficeSubView,
  CashDrawerShift,
  CommsLog,
  FinanceExpense,
  KhataEntry,
  KhataParty,
  OfflineSyncItem,
  OrderChannelType,
  OrderStatusType,
  PortalCatalogItem,
  PortalNotification,
  PortalOrder,
  ShopSettings,
  StaffMember,
} from "../types/portal";

interface PortalContextValue {
  // Navigation & Auth
  section: AppSection;
  setSection: (s: AppSection) => void;
  backofficeView: BackofficeSubView;
  setBackofficeView: (v: BackofficeSubView) => void;
  role: Role;
  setRole: (r: Role) => void;
  userName: string;
  userPhone: string;
  isAuthenticated: boolean;
  signIn: (name: string, phone: string, role: Role) => void;
  signOut: () => void;
  counterLocked: boolean;
  unlockCounter: (pin: string) => boolean;
  lockCounter: () => void;

  // Connectivity & Sync
  isOnline: boolean;
  syncQueue: OfflineSyncItem[];
  checkServerHealth: () => Promise<boolean>;
  flushSyncQueue: () => Promise<number>;

  // Settings & Language
  settings: ShopSettings;
  updateSettings: (patch: Partial<ShopSettings>) => void;
  toggleLanguage: () => void;

  // Catalog & Inventory
  catalog: PortalCatalogItem[];
  addCatalogItem: (item: Omit<PortalCatalogItem, "id">) => void;
  adjustStock: (itemId: string, delta: number) => void;

  // Cart & Orders
  cart: Record<string, number>;
  addToCart: (itemId: string, qty?: number) => void;
  setCartQty: (itemId: string, qty: number) => void;
  clearCart: () => void;
  orders: PortalOrder[];
  placeOrder: (opts: {
    channel: OrderChannelType;
    customerName: string;
    customerPhone: string;
    address: string;
    paymentMethod: PaymentMethodType;
    couponCode?: string;
    txRef?: string;
    receiptUrl?: string;
    cashTenderedPaisa?: number;
    partyId?: string;
  }) => Promise<PortalOrder>;
  verifyManualPayment: (orderId: string) => void;
  updateOrderStatus: (
    orderId: string,
    status: OrderStatusType,
    extra?: { packedBy?: string; shelfBin?: string; riderName?: string; collectCod?: boolean }
  ) => void;

  // Khata
  khataParties: KhataParty[];
  khataEntries: KhataEntry[];
  addKhataEntry: (opts: {
    partyId: string;
    direction: "UDHAAR_GIVEN" | "PAISE_MILE" | "ADJUSTMENT";
    amountPaisa: number;
    note: string;
  }) => Promise<void>;
  confirmKhataPartialPayment: (partyId: string) => void;

  // Cash Drawer & Finance
  shift: CashDrawerShift;
  closeAndReopenShift: (openingFloatPaisa: number) => void;
  expenses: FinanceExpense[];
  addExpense: (title: string, category: FinanceExpense["category"], amountPaisa: number) => void;

  // Staff, Comms, Notifications, AI Copilot
  staff: StaffMember[];
  comms: CommsLog[];
  sendComms: (channel: CommsLog["channel"], recipient: string, message: string) => void;
  notifications: PortalNotification[];
  unreadCount: number;
  markAllNotificationsRead: () => void;
  newsletterSubscribe: (contact: string) => Promise<void>;
  aiMessages: AiChatMessage[];
  sendAiMessage: (text: string) => Promise<void>;
  aiLoading: boolean;

  // Modals
  receiptOrder: PortalOrder | null;
  setReceiptOrder: (o: PortalOrder | null) => void;
  trackingOrder: PortalOrder | null;
  setTrackingOrder: (o: PortalOrder | null) => void;
  showNotifications: boolean;
  setShowNotifications: (b: boolean) => void;
  showAiCopilot: boolean;
  setShowAiCopilot: (b: boolean) => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function KkgsPortalProvider({ children }: { children: React.ReactNode }) {
  const [section, setSection] = useState<AppSection>("SHOP");
  const [backofficeView, setBackofficeView] = useState<BackofficeSubView>("DASHBOARD");
  const [role, setRole] = useState<Role>("OWNER");
  const [userName, setUserName] = useState("Kamran Akmal");
  const [userPhone, setUserPhone] = useState("0300-8421900");
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [counterLocked, setCounterLocked] = useState(false);

  const [isOnline, setIsOnline] = useState(false);
  const [syncQueue, setSyncQueue] = useState<OfflineSyncItem[]>([]);
  const [settings, setSettings] = useState<ShopSettings>(INITIAL_SETTINGS);
  const [catalog, setCatalog] = useState<PortalCatalogItem[]>(INITIAL_CATALOG);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [orders, setOrders] = useState<PortalOrder[]>(INITIAL_ORDERS);
  const [khataParties, setKhataParties] = useState<KhataParty[]>(INITIAL_KHATA_PARTIES);
  const [khataEntries, setKhataEntries] = useState<KhataEntry[]>(INITIAL_KHATA_ENTRIES);
  const [shift, setShift] = useState<CashDrawerShift>(INITIAL_SHIFT);
  const [expenses, setExpenses] = useState<FinanceExpense[]>(INITIAL_EXPENSES);
  const [staff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [comms, setComms] = useState<CommsLog[]>(INITIAL_COMMS);
  const [notifications, setNotifications] = useState<PortalNotification[]>(INITIAL_NOTIFICATIONS);

  const [aiMessages, setAiMessages] = useState<AiChatMessage[]>([
    {
      id: "ai-welcome",
      sender: "COPILOT",
      text: "Assalam-o-Alaikum! Main KKGS AI Copilot hoon. Ask about today's sales, low stock, Khata balances, or Parchi totals.",
      createdAt: new Date().toISOString(),
    },
  ]);
  const [aiLoading, setAiLoading] = useState(false);

  const [receiptOrder, setReceiptOrder] = useState<PortalOrder | null>(null);
  const [trackingOrder, setTrackingOrder] = useState<PortalOrder | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showAiCopilot, setShowAiCopilot] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    void (async () => {
      const saved = await loadPersistedState();
      if (saved) {
        if (saved.role) setRole(saved.role);
        if (saved.userName) setUserName(saved.userName);
        if (saved.userPhone) setUserPhone(saved.userPhone);
        if (saved.settings) setSettings(saved.settings);
        if (saved.catalog) setCatalog(saved.catalog);
        if (saved.cart) setCart(saved.cart);
        if (saved.orders) setOrders(saved.orders);
        if (saved.khataParties) setKhataParties(saved.khataParties);
        if (saved.khataEntries) setKhataEntries(saved.khataEntries);
        if (saved.shift) setShift(saved.shift);
        if (saved.expenses) setExpenses(saved.expenses);
        if (saved.comms) setComms(saved.comms);
        if (saved.syncQueue) setSyncQueue(saved.syncQueue);
      }
      setHydrated(true);
    })();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const timer = setTimeout(() => {
      void savePersistedState({
        role,
        userName,
        userPhone,
        settings,
        catalog,
        cart,
        orders,
        khataParties,
        khataEntries,
        shift,
        expenses,
        comms,
        syncQueue,
      });
    }, 350);
    return () => clearTimeout(timer);
  }, [
    hydrated,
    role,
    userName,
    userPhone,
    settings,
    catalog,
    cart,
    orders,
    khataParties,
    khataEntries,
    shift,
    expenses,
    comms,
    syncQueue,
  ]);

  const pushNotif = useCallback(
    (title: string, body: string, category: PortalNotification["category"]) => {
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title,
          body,
          category,
          read: false,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    },
    []
  );

  const checkServerHealth = useCallback(async () => {
    const res = await portalApi.health(settings.apiBaseUrl);
    setIsOnline(res.ok);
    return res.ok;
  }, [settings.apiBaseUrl]);

  useEffect(() => {
    void checkServerHealth();
  }, [checkServerHealth]);

  const flushSyncQueue = useCallback(async () => {
    const pending = syncQueue.filter((i) => i.status === "PENDING");
    if (pending.length === 0) return 0;
    const res = await portalApi.syncBatch(settings.apiBaseUrl, {
      operations: pending.map((p) => ({ id: p.id, kind: p.kind, ...p.payload })),
    });
    if (res.ok) {
      setSyncQueue((prev) =>
        prev.map((item) =>
          item.status === "PENDING" ? { ...item, status: "SYNCED" } : item
        )
      );
      setIsOnline(true);
      pushNotif("Offline Queue Synced", `${pending.length} operations synced to server.`, "SYSTEM");
      return pending.length;
    }
    return 0;
  }, [pushNotif, settings.apiBaseUrl, syncQueue]);

  const signIn = (name: string, phone: string, nextRole: Role) => {
    setUserName(name.trim() || "KKGS User");
    setUserPhone(phone.trim() || "0300-0000000");
    setRole(nextRole);
    setIsAuthenticated(true);
  };

  const signOut = () => {
    setIsAuthenticated(false);
    setRole("CUSTOMER");
    setBackofficeView("AUTH");
  };

  const unlockCounter = (pin: string) => {
    const match = staff.find((s) => s.pin === pin && s.active);
    if (match || pin === "0000") {
      setCounterLocked(false);
      if (match) {
        setRole(match.role);
        setUserName(match.name);
      }
      return true;
    }
    return false;
  };

  const lockCounter = () => setCounterLocked(true);

  const updateSettings = (patch: Partial<ShopSettings>) =>
    setSettings((prev) => ({ ...prev, ...patch }));

  const toggleLanguage = () =>
    setSettings((prev) => ({
      ...prev,
      language: prev.language === "en" ? "ur" : "en",
    }));

  const addToCart = (itemId: string, qty = 1) => {
    Vibration.vibrate(10);
    setCart((prev) => ({ ...prev, [itemId]: (prev[itemId] ?? 0) + qty }));
  };

  const setCartQty = (itemId: string, qty: number) => {
    setCart((prev) => {
      const next = { ...prev };
      if (qty <= 0) delete next[itemId];
      else next[itemId] = qty;
      return next;
    });
  };

  const clearCart = () => setCart({});

  const addCatalogItem = (item: Omit<PortalCatalogItem, "id">) => {
    setCatalog((prev) => [{ ...item, id: `item-${Date.now()}` }, ...prev]);
  };

  const adjustStock = (itemId: string, delta: number) => {
    setCatalog((prev) =>
      prev.map((i) =>
        i.id === itemId ? { ...i, stockQty: Math.max(0, i.stockQty + delta) } : i
      )
    );
  };

  const placeOrder: PortalContextValue["placeOrder"] = async (opts) => {
    Vibration.vibrate(25);
    const lines = Object.entries(cart)
      .map(([itemId, qty]) => {
        const item = catalog.find((c) => c.id === itemId);
        if (!item || qty <= 0) return null;
        return { item, qty };
      })
      .filter((x): x is { item: PortalCatalogItem; qty: number } => Boolean(x));

    const posTotals = computePosTotals(
      lines.map((l) => ({
        itemId: l.item.id,
        qtyThousandths: l.qty * 1000,
        unitPricePaisa: paisa(l.item.unitPricePaisa),
      })),
      paisa(opts.cashTenderedPaisa ?? 0)
    );

    const subtotalPaisa = Number(posTotals.subtotalPaisa);
    const discountPaisa =
      opts.couponCode?.trim().toUpperCase() === "KKGS10" && subtotalPaisa >= 50000
        ? Math.min(50000, Math.round(subtotalPaisa * 0.1))
        : 0;
    const totalPaisa = Math.max(0, subtotalPaisa - discountPaisa);
    const changeDuePaisa =
      opts.cashTenderedPaisa && opts.cashTenderedPaisa > totalPaisa
        ? opts.cashTenderedPaisa - totalPaisa
        : 0;

    const codeNum = Math.floor(1000 + Math.random() * 9000);
    const now = new Date().toISOString();

    const paymentStatus: PortalOrder["paymentStatus"] =
      opts.paymentMethod === "EASYPAISA" ||
      opts.paymentMethod === "JAZZCASH" ||
      opts.paymentMethod === "BANK_TRANSFER"
        ? "PENDING_MANUAL"
        : opts.paymentMethod === "KHATA"
        ? "KHATA_PENDING_PARTIAL"
        : opts.paymentMethod === "COD"
        ? "COD_DUE"
        : "VERIFIED";

    const newOrder: PortalOrder = {
      id: `ord-${Date.now()}`,
      code: `TRK-${codeNum}`,
      receiptToken: `RCP-${codeNum}-KKGS`,
      channel: opts.channel,
      customerName: opts.customerName.trim() || "Walk-in Customer",
      customerPhone: opts.customerPhone.trim() || "0300-0000000",
      address: opts.address.trim() || (opts.channel === "COUNTER" ? "Counter Pickup" : "Mohalla Delivery"),
      status: opts.channel === "COUNTER" ? "COMPLETED" : "NEW",
      paymentMethod: opts.paymentMethod,
      paymentStatus,
      txRef: opts.txRef?.trim() || undefined,
      receiptUrl: opts.receiptUrl?.trim() || undefined,
      subtotalPaisa,
      discountPaisa,
      totalPaisa,
      cashTenderedPaisa: opts.cashTenderedPaisa,
      changeDuePaisa,
      items: lines.map((l) => ({
        itemId: l.item.id,
        name: l.item.name,
        qty: l.qty,
        unitPricePaisa: l.item.unitPricePaisa,
        lineTotalPaisa: l.qty * l.item.unitPricePaisa,
      })),
      createdAt: now,
      updatedAt: now,
    };

    setOrders((prev) => [newOrder, ...prev]);

    // Deduct stock locally
    setCatalog((prev) =>
      prev.map((c) => {
        const bought = cart[c.id] ?? 0;
        return bought > 0 ? { ...c, stockQty: Math.max(0, c.stockQty - bought) } : c;
      })
    );

    // Update cash drawer if cash/in-shop
    if (opts.paymentMethod === "PICKUP_IN_SHOP" || opts.channel === "COUNTER") {
      if (opts.paymentMethod !== "KHATA") {
        setShift((prev) => ({
          ...prev,
          cashSalesPaisa: prev.cashSalesPaisa + totalPaisa,
          expectedClosingPaisa: prev.expectedClosingPaisa + totalPaisa,
        }));
      }
    }

    // If Khata payment, add ledger entry
    if (opts.paymentMethod === "KHATA") {
      const targetPartyId = opts.partyId || khataParties[0]?.id || "party-1";
      await addKhataEntry({
        partyId: targetPartyId,
        direction: "UDHAAR_GIVEN",
        amountPaisa: totalPaisa,
        note: `Order #${newOrder.code}`,
      });
    }

    clearCart();

    // Sync to backend or enqueue offline
    const apiRes = await portalApi.posCheckout(settings.apiBaseUrl, {
      idempotencyKey: newOrder.id,
      lines: lines.map((l) => ({
        itemId: l.item.id,
        qtyThousandths: l.qty * 1000,
        unitPricePaisa: l.item.unitPricePaisa,
      })),
      cashTenderedPaisa: opts.cashTenderedPaisa,
    });

    if (!apiRes.ok) {
      setSyncQueue((prev) => [
        {
          id: `sync-${Date.now()}`,
          kind: "POS_CHECKOUT",
          payload: { orderCode: newOrder.code, totalPaisa },
          createdAt: now,
          status: "PENDING",
        },
        ...prev,
      ]);
    } else {
      setIsOnline(true);
    }

    pushNotif(
      `New Order #${newOrder.code}`,
      `${newOrder.customerName} · ${formatPkr(paisa(totalPaisa))} (${opts.paymentMethod})`,
      "ORDER"
    );

    return newOrder;
  };

  const verifyManualPayment = (orderId: string) => {
    Vibration.vibrate(20);
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              paymentStatus: "VERIFIED",
              status: o.status === "NEW" ? "CONFIRMED" : o.status,
              updatedAt: new Date().toISOString(),
            }
          : o
      )
    );
    pushNotif("Manual Payment Verified", `Verified by ${role} (${userName})`, "PAYMENT");
  };

  const updateOrderStatus: PortalContextValue["updateOrderStatus"] = (
    orderId,
    status,
    extra
  ) => {
    Vibration.vibrate(15);
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status,
              packedBy: extra?.packedBy ?? o.packedBy,
              shelfBin: extra?.shelfBin ?? o.shelfBin,
              riderName: extra?.riderName ?? o.riderName,
              paymentStatus: extra?.collectCod ? "COD_COLLECTED" : o.paymentStatus,
              updatedAt: new Date().toISOString(),
            }
          : o
      )
    );
  };

  const addKhataEntry: PortalContextValue["addKhataEntry"] = async ({
    partyId,
    direction,
    amountPaisa,
    note,
  }) => {
    const now = new Date().toISOString();
    const entry: KhataEntry = {
      id: `ke-${Date.now()}`,
      partyId,
      direction,
      amountPaisa,
      note,
      confirmedBy: direction === "PAISE_MILE" ? `${userName} (${role})` : undefined,
      hash: `0x${Math.random().toString(16).slice(2, 8)}`,
      createdAt: now,
    };
    setKhataEntries((prev) => [entry, ...prev]);
    setKhataParties((prev) =>
      prev.map((p) => {
        if (p.id !== partyId) return p;
        const delta =
          direction === "UDHAAR_GIVEN"
            ? amountPaisa
            : direction === "PAISE_MILE"
            ? -amountPaisa
            : amountPaisa;
        return {
          ...p,
          balancePaisa: Math.max(0, p.balancePaisa + delta),
          partialConfirmed: direction === "PAISE_MILE" ? true : p.partialConfirmed,
        };
      })
    );

    const apiRes = await portalApi.khataEntry(settings.apiBaseUrl, {
      shopId: settings.slug,
      partyId,
      direction,
      amountPaisa,
    });
    if (!apiRes.ok) {
      setSyncQueue((prev) => [
        {
          id: `sync-k-${Date.now()}`,
          kind: "KHATA_ENTRY",
          payload: { partyId, direction, amountPaisa },
          createdAt: now,
          status: "PENDING",
        },
        ...prev,
      ]);
    }
  };

  const confirmKhataPartialPayment = (partyId: string) => {
    if (role !== "OWNER" && role !== "MANAGER" && role !== "SUPER_ADMIN") return;
    Vibration.vibrate(25);
    setKhataParties((prev) =>
      prev.map((p) => (p.id === partyId ? { ...p, partialConfirmed: true } : p))
    );
    pushNotif("Khata Partial Payment Confirmed", `Stamped WASOOL by ${userName}`, "KHATA");
  };

  const closeAndReopenShift = (openingFloatPaisa: number) => {
    Vibration.vibrate(20);
    setShift({
      id: `shift-${Date.now()}`,
      openedBy: `${userName} (${role})`,
      openedAt: new Date().toISOString(),
      openingFloatPaisa,
      cashSalesPaisa: 0,
      cashRefundsPaisa: 0,
      expensesPaisa: 0,
      expectedClosingPaisa: openingFloatPaisa,
      status: "OPEN",
    });
  };

  const addExpense = (
    title: string,
    category: FinanceExpense["category"],
    amountPaisa: number
  ) => {
    setExpenses((prev) => [
      { id: `exp-${Date.now()}`, title, category, amountPaisa, createdAt: new Date().toISOString() },
      ...prev,
    ]);
    setShift((prev) => ({
      ...prev,
      expensesPaisa: prev.expensesPaisa + amountPaisa,
      expectedClosingPaisa: prev.expectedClosingPaisa - amountPaisa,
    }));
  };

  const sendComms = (
    channel: CommsLog["channel"],
    recipient: string,
    message: string
  ) => {
    Vibration.vibrate(15);
    setComms((prev) => [
      {
        id: `cm-${Date.now()}`,
        channel,
        recipient,
        message,
        status: isOnline ? "SENT" : "QUEUED",
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const markAllNotificationsRead = () =>
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

  const newsletterSubscribe = async (contact: string) => {
    const res = await portalApi.newsletterSubscribe(settings.apiBaseUrl, {
      contact,
      channel: contact.includes("@") ? "EMAIL" : "WHATSAPP",
    });
    if (!res.ok) {
      setSyncQueue((prev) => [
        {
          id: `sync-nl-${Date.now()}`,
          kind: "NEWSLETTER",
          payload: { contact },
          createdAt: new Date().toISOString(),
          status: "PENDING",
        },
        ...prev,
      ]);
    }
    pushNotif("Subscribed to Alerts", `${contact} joined KKGS Portal alerts`, "SYSTEM");
  };

  const sendAiMessage = async (text: string) => {
    const userMsg: AiChatMessage = {
      id: `u-${Date.now()}`,
      sender: "USER",
      text,
      createdAt: new Date().toISOString(),
    };
    setAiMessages((prev) => [...prev, userMsg]);
    setAiLoading(true);

    const totalSales = orders.reduce((s, o) => s + o.totalPaisa, 0);
    const totalKhata = khataParties.reduce((s, p) => s + p.balancePaisa, 0);
    const lowStock = catalog.filter((c) => c.stockQty <= c.lowStockThreshold);

    const res = await portalApi.aiChat(settings.apiBaseUrl, {
      message: text,
      role,
      context: { totalSales, totalKhata, lowStockCount: lowStock.length },
    });

    let replyText = res.data?.reply || res.data?.answer;
    if (!replyText) {
      const lower = text.toLowerCase();
      if (lower.includes("stock") || lower.includes("low")) {
        replyText =
          lowStock.length > 0
            ? `Low stock items (${lowStock.length}): ${lowStock
                .map((i) => `${i.name} (${i.stockQty} ${i.unit})`)
                .join(", ")}.`
            : "All catalog items are above low-stock thresholds.";
      } else if (lower.includes("khata") || lower.includes("udhar")) {
        replyText = `Total Khata receivable across ${khataParties.length} parties is ${formatPkr(
          paisa(totalKhata)
        )}.`;
      } else {
        replyText = `KKGS Summary: ${orders.length} orders totaling ${formatPkr(
          paisa(totalSales)
        )}, ${lowStock.length} low-stock alerts, and ${formatPkr(
          paisa(totalKhata)
        )} Khata receivable.`;
      }
    }

    setAiMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        sender: "COPILOT",
        text: replyText,
        createdAt: new Date().toISOString(),
      },
    ]);
    setAiLoading(false);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <PortalContext.Provider
      value={{
        section,
        setSection,
        backofficeView,
        setBackofficeView,
        role,
        setRole,
        userName,
        userPhone,
        isAuthenticated,
        signIn,
        signOut,
        counterLocked,
        unlockCounter,
        lockCounter,
        isOnline,
        syncQueue,
        checkServerHealth,
        flushSyncQueue,
        settings,
        updateSettings,
        toggleLanguage,
        catalog,
        addCatalogItem,
        adjustStock,
        cart,
        addToCart,
        setCartQty,
        clearCart,
        orders,
        placeOrder,
        verifyManualPayment,
        updateOrderStatus,
        khataParties,
        khataEntries,
        addKhataEntry,
        confirmKhataPartialPayment,
        shift,
        closeAndReopenShift,
        expenses,
        addExpense,
        staff,
        comms,
        sendComms,
        notifications,
        unreadCount,
        markAllNotificationsRead,
        newsletterSubscribe,
        aiMessages,
        sendAiMessage,
        aiLoading,
        receiptOrder,
        setReceiptOrder,
        trackingOrder,
        setTrackingOrder,
        showNotifications,
        setShowNotifications,
        showAiCopilot,
        setShowAiCopilot,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error("usePortal must be used inside KkgsPortalProvider");
  return ctx;
}
