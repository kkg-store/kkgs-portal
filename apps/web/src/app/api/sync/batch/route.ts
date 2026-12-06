import { NextResponse } from "next/server";

const SEEN_KEYS = new Set<string>();

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as {
    mutations?: Array<{ idempotencyKey: string; kind: string }>;
  } | null;

  if (!body || !Array.isArray(body.mutations)) {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid batch" } },
      { status: 400 }
    );
  }

  const results = body.mutations.map((m) => {
    const duplicate = SEEN_KEYS.has(m.idempotencyKey);
    SEEN_KEYS.add(m.idempotencyKey);
    return {
      idempotencyKey: m.idempotencyKey,
      status: "SYNCED" as const,
      deduplicated: duplicate,
    };
  });

  return NextResponse.json({ ok: true, data: { results } });
}
