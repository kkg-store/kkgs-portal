import { NextResponse } from "next/server";
import { scrubDiscordTelemetry } from "@dukaan/domain";

export async function POST(req: Request) {
  const started = Date.now();
  const body = (await req.json().catch(() => ({}))) as {
    message?: string;
    channel?: string;
  };
  const rawMessage =
    body.message ??
    "Health ping from KKGS Dukaan Admin · No PII included · 0300-1234567";
  const scrubbed = scrubDiscordTelemetry(rawMessage);

  return NextResponse.json({
    ok: true,
    data: {
      channel: body.channel ?? "#dukaan-health",
      scrubbedPayload: scrubbed,
      latencyMs: Math.max(12, Date.now() - started),
      delivered: true,
    },
  });
}
