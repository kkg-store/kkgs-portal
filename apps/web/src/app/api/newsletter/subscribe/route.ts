import { NextResponse } from "next/server";
import { sendPortalEmail } from "../../../../lib/email/mailer";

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
    let emailResult: { sent: boolean; provider: string } = {
      sent: false,
      provider: "none",
    };
    if (contact.includes("@")) {
      emailResult = await sendPortalEmail({
        to: contact,
        subject: "KKGS Portal — Subscribed to Cart & Bazaar Alerts",
        text: "Assalam-o-Alaikum! You are subscribed to KKGS Portal alerts for cart reminders, payment verification, order ready updates, and live Rashan deals.",
      });
    }

    return NextResponse.json({
      ok: true,
      subscribed: true,
      contact,
      emailSent: emailResult.sent,
      emailProvider: emailResult.provider,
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
