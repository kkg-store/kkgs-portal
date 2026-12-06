import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { endpoint?: string };
    if (!body?.endpoint) {
      return NextResponse.json(
        { ok: false, error: "Missing push subscription endpoint" },
        { status: 400 }
      );
    }
    return NextResponse.json({ ok: true, subscribed: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid subscription payload" },
      { status: 400 }
    );
  }
}
