import { NextResponse } from "next/server";
import { formatPkr, paisa } from "@dukaan/domain";
import { buildLedgerEntry, type LedgerDirection } from "@dukaan/domain/server";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      shopId?: string;
      partyId?: string;
      direction?: LedgerDirection;
      amountPaisa?: number;
      prevHash?: string;
    };

    if (!body.partyId || !body.direction || typeof body.amountPaisa !== "number") {
      return NextResponse.json(
        { ok: false, error: { code: "VALIDATION_ERROR", message: "Missing partyId, direction, or amountPaisa" } },
        { status: 400 }
      );
    }

    const entry = buildLedgerEntry({
      id: `le-${Date.now()}`,
      shopId: body.shopId ?? "shop-default",
      partyId: body.partyId,
      direction: body.direction,
      amountPaisa: paisa(body.amountPaisa),
      prevHash: body.prevHash ?? "GENESIS",
    });

    return NextResponse.json({
      ok: true,
      data: {
        id: entry.id,
        direction: entry.direction,
        amountPaisa: entry.amountPaisa.toString(),
        formattedAmount: formatPkr(entry.amountPaisa),
        prevHash: entry.prevHash,
        hash: entry.hash,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: err instanceof Error ? err.message : "Invalid ledger entry",
        },
      },
      { status: 400 }
    );
  }
}
