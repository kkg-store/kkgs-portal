import { NextResponse } from "next/server";
import { computePosTotals, formatPkr, paisa } from "@dukaan/domain";

interface CheckoutLineBody {
  itemId: string;
  qtyThousandths: number;
  unitPricePaisa: number;
  discountBps?: number;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      idempotencyKey?: string;
      lines?: CheckoutLineBody[];
      cashTenderedPaisa?: number;
    };

    if (!body.idempotencyKey || !Array.isArray(body.lines) || body.lines.length === 0) {
      return NextResponse.json(
        { ok: false, error: { code: "VALIDATION_ERROR", message: "Missing idempotencyKey or lines" } },
        { status: 400 }
      );
    }

    const totals = computePosTotals(
      body.lines.map((l) => ({
        itemId: l.itemId,
        qtyThousandths: l.qtyThousandths,
        unitPricePaisa: paisa(l.unitPricePaisa),
        discountBps: l.discountBps,
      })),
      paisa(body.cashTenderedPaisa ?? 0)
    );

    return NextResponse.json({
      ok: true,
      data: {
        idempotencyKey: body.idempotencyKey,
        subtotalPaisa: totals.subtotalPaisa.toString(),
        discountPaisa: totals.discountPaisa.toString(),
        netTotalPaisa: totals.netTotalPaisa.toString(),
        cashPaidPaisa: totals.cashPaidPaisa.toString(),
        udhaarPaisa: totals.udhaarPaisa.toString(),
        changeDuePaisa: totals.changeDuePaisa.toString(),
        formattedTotal: formatPkr(totals.netTotalPaisa),
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: err instanceof Error ? err.message : "Invalid checkout payload",
        },
      },
      { status: 400 }
    );
  }
}
