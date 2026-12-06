import { NextResponse } from "next/server";
import { SAMPLE_ITEMS } from "../../../../lib/store/demoSeed";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const sinceVersion = Number(searchParams.get("sinceVersion") ?? "0");
  return NextResponse.json({
    ok: true,
    data: {
      version: 1,
      sinceVersion,
      items: sinceVersion < 1 ? SAMPLE_ITEMS : [],
    },
  });
}
