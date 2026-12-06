import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      contact?: string;
      topics?: string[];
    };
    const contact = body.contact?.trim() ?? "";
    if (!contact || contact.length < 4) {
      return NextResponse.json(
        { ok: false, error: "Enter a valid email or WhatsApp number." },
        { status: 400 }
      );
    }
    return NextResponse.json({
      ok: true,
      subscribed: true,
      contact,
      topics: body.topics ?? [
        "ABANDONED_CART",
        "PAYMENT_PENDING",
        "ORDER_READY",
        "LIVE_EVENT",
      ],
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid newsletter payload." },
      { status: 400 }
    );
  }
}
