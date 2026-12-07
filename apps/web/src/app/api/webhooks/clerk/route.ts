import crypto from "node:crypto";
import { NextResponse } from "next/server";

const WEBHOOK_TOLERANCE_SECONDS = 300;

function verifyClerkWebhookSignature(params: {
  payload: string;
  svixId: string;
  svixTimestamp: string;
  svixSignature: string;
  secret: string;
}): boolean {
  const { payload, svixId, svixTimestamp, svixSignature, secret } = params;

  const timestampSeconds = Number(svixTimestamp);
  if (!Number.isFinite(timestampSeconds)) {
    return false;
  }
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSeconds - timestampSeconds) > WEBHOOK_TOLERANCE_SECONDS) {
    return false;
  }

  const secretBase64 = secret.startsWith("whsec_") ? secret.slice(6) : secret;
  const secretBytes = Buffer.from(secretBase64, "base64");
  const signedContent = `${svixId}.${svixTimestamp}.${payload}`;
  const expectedSig = crypto
    .createHmac("sha256", secretBytes)
    .update(signedContent)
    .digest("base64");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  const signatures = svixSignature.split(" ");
  for (const entry of signatures) {
    const [version, sig] = entry.split(",");
    if (version !== "v1" || !sig) continue;
    const sigBuf = Buffer.from(sig, "utf8");
    if (
      sigBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(sigBuf, expectedBuf)
    ) {
      return true;
    }
  }

  return false;
}

interface ClerkWebhookEvent {
  type?: string;
  data?: {
    id?: string;
    email_addresses?: Array<{ email_address?: string }>;
    first_name?: string | null;
    last_name?: string | null;
  };
}

export async function POST(req: Request) {
  const secret = process.env.CLERK_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { ok: false, error: "CLERK_WEBHOOK_SECRET is not configured" },
      { status: 500 }
    );
  }

  const svixId = req.headers.get("svix-id");
  const svixTimestamp = req.headers.get("svix-timestamp");
  const svixSignature = req.headers.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json(
      { ok: false, error: "Missing Svix webhook headers" },
      { status: 400 }
    );
  }

  const payload = await req.text();
  const isValid = verifyClerkWebhookSignature({
    payload,
    svixId,
    svixTimestamp,
    svixSignature,
    secret,
  });

  if (!isValid) {
    return NextResponse.json(
      { ok: false, error: "Invalid webhook signature" },
      { status: 401 }
    );
  }

  let event: ClerkWebhookEvent;
  try {
    event = JSON.parse(payload) as ClerkWebhookEvent;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  const eventType = event.type ?? "unknown";
  const clerkUserId = event.data?.id ?? null;

  switch (eventType) {
    case "user.created":
    case "user.updated":
    case "user.deleted":
      return NextResponse.json({
        ok: true,
        received: true,
        eventType,
        clerkUserId,
      });
    default:
      return NextResponse.json({
        ok: true,
        received: true,
        ignored: true,
        eventType,
      });
  }
}
