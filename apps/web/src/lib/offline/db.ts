"use client";

export interface OfflineItem {
  id: string;
  sku: string;
  barcode?: string;
  name: string;
  nameUr?: string;
  unitPricePaisa: number;
  baseUnit: string;
  stockThousandths: number;
  isFavorite?: boolean;
}

export interface OfflineCustomer {
  id: string;
  name: string;
  phone: string;
  balancePaisa: number;
  creditLimitPaisa: number;
}

export interface HeldCart {
  id: string;
  label: string;
  lines: Array<{
    itemId: string;
    name: string;
    qtyThousandths: number;
    unitPricePaisa: number;
    unit: string;
  }>;
  customerId?: string;
  createdAt: number;
}

export interface OfflineMutation {
  idempotencyKey: string;
  kind: "POS_CHECKOUT" | "KHATA_ENTRY" | "PACK_EVENT" | "POD_DELIVERY" | "ATTENDANCE";
  payload: Record<string, unknown>;
  status: "PENDING" | "SYNCED" | "NEEDS_ATTENTION";
  createdAt: number;
  error?: string;
}

const DB_NAME = "dukaan-offline-v1";
const DB_VERSION = 1;

function openOfflineDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("items")) {
        db.createObjectStore("items", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("customers")) {
        db.createObjectStore("customers", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("heldCarts")) {
        db.createObjectStore("heldCarts", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("mutationQueue")) {
        db.createObjectStore("mutationQueue", { keyPath: "idempotencyKey" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB open failed"));
  });
}

export async function enqueueOfflineMutation(
  mutation: OfflineMutation
): Promise<{ ok: boolean; error?: string }> {
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("mutationQueue", "readwrite");
      tx.objectStore("mutationQueue").put(mutation);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Offline write failed",
    };
  }
}

export async function listPendingMutations(): Promise<OfflineMutation[]> {
  try {
    const db = await openOfflineDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("mutationQueue", "readonly");
      const req = tx.objectStore("mutationQueue").getAll();
      req.onsuccess = () => {
        const all = (req.result as OfflineMutation[]) ?? [];
        resolve(
          all
            .filter((m) => m.status === "PENDING")
            .sort((a, b) => a.createdAt - b.createdAt)
        );
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function markMutationSynced(idempotencyKey: string): Promise<void> {
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("mutationQueue", "readwrite");
      const store = tx.objectStore("mutationQueue");
      const getReq = store.get(idempotencyKey);
      getReq.onsuccess = () => {
        const existing = getReq.result as OfflineMutation | undefined;
        if (existing) {
          store.put({ ...existing, status: "SYNCED" });
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // non-fatal in fallback mode
  }
}

export async function saveHeldCart(cart: HeldCart): Promise<void> {
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("heldCarts", "readwrite");
      tx.objectStore("heldCarts").put(cart);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // non-fatal
  }
}

export async function listHeldCarts(): Promise<HeldCart[]> {
  try {
    const db = await openOfflineDb();
    return await new Promise((resolve) => {
      const tx = db.transaction("heldCarts", "readonly");
      const req = tx.objectStore("heldCarts").getAll();
      req.onsuccess = () => resolve((req.result as HeldCart[]) ?? []);
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function deleteHeldCart(id: string): Promise<void> {
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction("heldCarts", "readwrite");
      tx.objectStore("heldCarts").delete(id);
      tx.oncomplete = () => resolve();
    });
  } catch {
    // non-fatal
  }
}
