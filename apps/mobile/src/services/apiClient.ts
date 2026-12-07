const DEFAULT_API_BASE =
  process.env.EXPO_PUBLIC_API_URL || "https://kkgs-portal.vercel.app";

export interface ApiResponse<T = unknown> {
  ok: boolean;
  data?: T;
  error?: { code?: string; message?: string };
}

async function requestJson<T>(
  baseUrl: string,
  path: string,
  init?: RequestInit
): Promise<ApiResponse<T>> {
  const cleanBase = (baseUrl || DEFAULT_API_BASE).replace(/\/+$/, "");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(`${cleanBase}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
      signal: controller.signal,
    });
    const json = (await res.json()) as ApiResponse<T>;
    return json;
  } catch (err) {
    return {
      ok: false,
      error: {
        code: "NETWORK_OFFLINE",
        message: err instanceof Error ? err.message : "Network unreachable",
      },
    };
  } finally {
    clearTimeout(timer);
  }
}

export const portalApi = {
  health: (baseUrl: string) => requestJson(baseUrl, "/api/health"),

  catalogDelta: (baseUrl: string, since?: string) =>
    requestJson(
      baseUrl,
      `/api/catalog/delta${since ? `?since=${encodeURIComponent(since)}` : ""}`
    ),

  posCheckout: (
    baseUrl: string,
    payload: {
      idempotencyKey: string;
      lines: Array<{
        itemId: string;
        qtyThousandths: number;
        unitPricePaisa: number;
        discountBps?: number;
      }>;
      cashTenderedPaisa?: number;
    }
  ) =>
    requestJson(baseUrl, "/api/pos/checkout", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  khataEntry: (
    baseUrl: string,
    payload: {
      shopId?: string;
      partyId: string;
      direction: "UDHAAR_GIVEN" | "PAISE_MILE" | "ADJUSTMENT";
      amountPaisa: number;
      prevHash?: string;
    }
  ) =>
    requestJson(baseUrl, "/api/khata/entry", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  newsletterSubscribe: (
    baseUrl: string,
    payload: { contact: string; channel?: string }
  ) =>
    requestJson(baseUrl, "/api/newsletter/subscribe", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  syncBatch: (
    baseUrl: string,
    payload: { operations: Array<Record<string, unknown>> }
  ) =>
    requestJson(baseUrl, "/api/sync/batch", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  aiChat: (
    baseUrl: string,
    payload: { message: string; role?: string; context?: Record<string, unknown> }
  ) =>
    requestJson<{ reply?: string; answer?: string }>(baseUrl, "/api/ai/chat", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  pushSubscribe: (
    baseUrl: string,
    payload: { token: string; platform: "android" }
  ) =>
    requestJson(baseUrl, "/api/push/subscribe", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  uploadReceipt: (
    baseUrl: string,
    payload: { fileName: string; mimeType: string; dataBase64: string }
  ) =>
    requestJson<{ url: string; provider: string }>(
      baseUrl,
      "/api/uploads/receipt",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    ),
};
