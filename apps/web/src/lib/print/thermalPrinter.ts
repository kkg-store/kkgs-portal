export interface ThermalReceiptPayload {
  shopName: string;
  receiptNo: string;
  dateIso: string;
  items: Array<{ name: string; qtyLabel: string; amountLabel: string }>;
  totalLabel: string;
  paymentLabel: string;
}

export function buildEscPosText(payload: ThermalReceiptPayload): string {
  const hr = "--------------------------------";
  const lines = [
    payload.shopName.toUpperCase(),
    `Receipt: ${payload.receiptNo}`,
    `Date: ${payload.dateIso.slice(0, 16).replace("T", " ")}`,
    hr,
    ...payload.items.map((i) => `${i.name} (${i.qtyLabel})  ${i.amountLabel}`),
    hr,
    `TOTAL: ${payload.totalLabel}`,
    `MODE:  ${payload.paymentLabel}`,
    "Shukriya! Dobara tashreef laiyen.",
    "\n\n\n",
  ];
  return lines.join("\n");
}

export async function printThermalEscPos(
  payload: ThermalReceiptPayload
): Promise<{ ok: boolean; method: "serial" | "browser-print" }> {
  const nav = navigator as Navigator & {
    serial?: {
      requestPort: () => Promise<{
        open: (opts: { baudRate: number }) => Promise<void>;
        writable?: WritableStream<Uint8Array>;
      }>;
    };
  };

  if (typeof navigator !== "undefined" && nav.serial) {
    try {
      const port = await nav.serial.requestPort();
      await port.open({ baudRate: 9600 });
      const writer = port.writable?.getWriter();
      if (writer) {
        const encoder = new TextEncoder();
        const initCmd = new Uint8Array([0x1b, 0x40]);
        const cutCmd = new Uint8Array([0x1d, 0x56, 0x00]);
        await writer.write(initCmd);
        await writer.write(encoder.encode(buildEscPosText(payload)));
        await writer.write(cutCmd);
        writer.releaseLock();
        return { ok: true, method: "serial" };
      }
    } catch {
      // Fall back to browser 80mm print dialog
    }
  }

  if (typeof window !== "undefined") {
    window.print();
  }
  return { ok: true, method: "browser-print" };
}
