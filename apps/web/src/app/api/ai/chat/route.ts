import { NextResponse } from "next/server";
import { AiChatRequestSchema } from "@dukaan/contracts";
import { SAMPLE_ITEMS, SAMPLE_PARTIES } from "../../../../lib/store/demoSeed";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = AiChatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid AI request" } },
      { status: 400 }
    );
  }

  const { message, surface } = parsed.data;
  const lower = message.toLowerCase();

  if (surface === "STOREFRONT_HELPER") {
    const matched = SAMPLE_ITEMS.filter(
      (i) =>
        lower.includes(i.name.toLowerCase().split(" ")[0] ?? "") ||
        lower.includes(i.id)
    );
    const reply =
      matched.length > 0
        ? `We have ${matched
            .map(
              (m) =>
                `${m.name} at Rs ${(m.unitPricePaisa / 100).toLocaleString("en-PK")}/${m.baseUnit}`
            )
            .join(", ")} in stock for same-day mohalla delivery.`
        : "Al-Noor Karyana has Super Kernel Basmati (Rs 340/kg), Refined Sugar (Rs 155/kg), Cooking Oil 1L (Rs 520), and Chakki Atta 10kg (Rs 1,450). Ask me about any item or delivery slot!";

    return NextResponse.json({
      ok: true,
      data: {
        reply,
        citations: ["Storefront Catalog", "Mohalla Delivery"],
      },
    });
  }

  // Owner Copilot grounded logic
  if (lower.includes("draft") || lower.includes("payment") || lower.includes("udhaar")) {
    return NextResponse.json({
      ok: true,
      data: {
        reply:
          "I prepared a draft Khata payment entry for Tariq Mahmood. Please review the amount and confirm to append it to the SHA-256 ledger.",
        citations: ["Khata Ledger", "Party: Tariq Mahmood"],
        proposal: {
          id: `prop-${Date.now()}`,
          actionType: "KHATA_PAYMENT",
          title: "Record Payment (Paise Mile)",
          summary: "Tariq Mahmood · Rs 1,500 · Cash received at counter",
          amountPaisa: 150000,
          partyId: "party-tariq",
          partyName: "Tariq Mahmood",
          status: "PENDING",
        },
      },
    });
  }

  if (lower.includes("owe") || lower.includes("khata")) {
    const top = [...SAMPLE_PARTIES]
      .filter((p) => p.kind === "CUSTOMER")
      .sort((a, b) => b.balancePaisa - a.balancePaisa)
      .slice(0, 3);
    const list = top
      .map(
        (p) =>
          `${p.name}: Rs ${(p.balancePaisa / 100).toLocaleString("en-PK")} (${p.oldestUnpaidDays}d overdue)`
      )
      .join("; ");
    return NextResponse.json({
      ok: true,
      data: {
        reply: `Top Khata receivables right now: ${list}.`,
        citations: ["Khata Ledger", "Ageing Chase List"],
      },
    });
  }

  if (lower.includes("stock") || lower.includes("reorder")) {
    const low = SAMPLE_ITEMS.filter(
      (i) => i.stockThousandths <= i.reorderPointThousandths
    );
    return NextResponse.json({
      ok: true,
      data: {
        reply:
          low.length > 0
            ? `Items at or below reorder point: ${low
                .map(
                  (i) =>
                    `${i.name} (${i.stockThousandths / 1000} ${i.baseUnit} left)`
                )
                .join(", ")}.`
            : "All catalog items are currently above their reorder points.",
        citations: ["Inventory & FEFO", "Reorder Alerts"],
      },
    });
  }

  return NextResponse.json({
    ok: true,
    data: {
      reply:
        "Today's Shop Pulse: 3 active orders in queue, 1 low-stock alert (Full Cream Milk 1L), and Rs 15,550 total Khata receivables across 3 active customers.",
      citations: ["Shop Pulse", "Khata Ledger", "Live Stock"],
    },
  });
}
