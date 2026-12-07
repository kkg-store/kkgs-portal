import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Role } from "@dukaan/contracts";
import type {
  CashDrawerShift,
  CommsLog,
  FinanceExpense,
  KhataEntry,
  KhataParty,
  OfflineSyncItem,
  PortalCatalogItem,
  PortalOrder,
  ShopSettings,
} from "../types/portal";

const STORAGE_KEY = "kkgs_portal_state_v1";

export interface PersistedPortalState {
  role?: Role;
  userName?: string;
  userPhone?: string;
  settings?: ShopSettings;
  catalog?: PortalCatalogItem[];
  cart?: Record<string, number>;
  orders?: PortalOrder[];
  khataParties?: KhataParty[];
  khataEntries?: KhataEntry[];
  shift?: CashDrawerShift;
  expenses?: FinanceExpense[];
  comms?: CommsLog[];
  syncQueue?: OfflineSyncItem[];
}

export async function loadPersistedState(): Promise<PersistedPortalState | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedPortalState;
  } catch {
    return null;
  }
}

export async function savePersistedState(state: PersistedPortalState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or serialization failures silently
  }
}
