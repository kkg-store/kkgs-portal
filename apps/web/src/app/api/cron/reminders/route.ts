import { NextResponse } from "next/server";
import { evaluateReminderEligibility } from "@dukaan/domain";
import { SAMPLE_PARTIES } from "../../../../lib/store/demoSeed";

export async function POST() {
  const results = SAMPLE_PARTIES.filter((p) => p.kind === "CUSTOMER").map((p) => ({
    partyId: p.id,
    name: p.name,
    decision: evaluateReminderEligibility({
      partyOptedOut: false,
      khataPaused: false,
      hasOpenDispute: false,
      balancePaisa: BigInt(p.balancePaisa),
      minThresholdPaisa: 10000n,
      daysOverdue: p.oldestUnpaidDays,
      sentRecentlyWithinCooldown: false,
      dailyShopCapReached: false,
      isQuietHour: false,
      isJummaWindow: false,
      isHoliday: false,
    }),
  }));

  return NextResponse.json({ ok: true, data: { planned: results } });
}
