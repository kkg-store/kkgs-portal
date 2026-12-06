import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  buildWhatsAppLink,
  computeAgeingBuckets,
  computeChasePriorityScore,
  computeGuardrailSuggestion,
  evaluateReminderEligibility,
  forecastWma28DaySeasonal,
  lintReminderTemplate,
  paisa,
  parseWhatsappOrderMessage,
  scrubDiscordTelemetry,
} from "./index";

describe("whatsappParser (S26)", () => {
  const catalog = [
    { id: "1", name: "Super Kernel Basmati Rice", aliases: ["chawal", "basmati"], baseUnit: "kg" },
    { id: "2", name: "Refined White Sugar", aliases: ["cheeni", "sugar"], baseUnit: "kg" },
    { id: "3", name: "Farm Fresh Eggs", aliases: ["anday", "eggs"], baseUnit: "pcs" },
  ];

  it("parses Urdu/Roman Urdu & metric/local units", () => {
    const parsed = parseWhatsappOrderMessage(
      "2 kg chawal\n1 pao cheeni\n1 dozen anday\n1 unknown item",
      catalog
    );
    expect(parsed).toHaveLength(4);
    expect(parsed[0]!.matchedItemId).toBe("1");
    expect(parsed[0]!.qtyThousandths).toBe(2000);
    expect(parsed[1]!.matchedItemId).toBe("2");
    expect(parsed[1]!.qtyThousandths).toBe(250);
    expect(parsed[2]!.matchedItemId).toBe("3");
    expect(parsed[2]!.qtyThousandths).toBe(12000);
    expect(parsed[3]!.confidence).toBe("NOT_FOUND");
  });
});

describe("comms & polite reminder engine", () => {
  it("skips opted-out, paused, disputed, or quiet-hour customers", () => {
    expect(
      evaluateReminderEligibility({
        partyOptedOut: true,
        khataPaused: false,
        hasOpenDispute: false,
        balancePaisa: 50000n,
        minThresholdPaisa: 10000n,
        daysOverdue: 10,
        sentRecentlyWithinCooldown: false,
        dailyShopCapReached: false,
        isQuietHour: false,
        isJummaWindow: false,
        isHoliday: false,
      })
    ).toEqual({ eligible: false, reason: "OPTED_OUT" });

    expect(
      evaluateReminderEligibility({
        partyOptedOut: false,
        khataPaused: false,
        hasOpenDispute: false,
        balancePaisa: 50000n,
        minThresholdPaisa: 10000n,
        daysOverdue: 10,
        sentRecentlyWithinCooldown: false,
        dailyShopCapReached: false,
        isQuietHour: false,
        isJummaWindow: false,
        isHoliday: false,
      })
    ).toEqual({ eligible: true });
  });

  it("lints forbidden harsh terms and builds wa.me links", () => {
    expect(lintReminderTemplate("Assalam-o-Alaikum, friendly balance reminder.").valid).toBe(true);
    expect(lintReminderTemplate("We will take police action!").valid).toBe(false);
    expect(buildWhatsAppLink("+923001234567", "Salaam")).toContain("https://wa.me/923001234567");
  });
});

describe("discordScrub & khataAdvanced & reports", () => {
  it("scrubs phones, emails, and API secrets", () => {
    const out = scrubDiscordTelemetry("User 0300-1234567 mail test@example.com key AIzaSyAbc123456789");
    expect(out).not.toContain("0300-1234567");
    expect(out).not.toContain("test@example.com");
    expect(out).not.toContain("AIzaSyAbc123456789");
  });

  it("computes ageing buckets, chase score, guardrails, and demand forecast", () => {
    const buckets = computeAgeingBuckets([
      { amountPaisa: paisa(10000), ageDays: 3 },
      { amountPaisa: paisa(25000), ageDays: 45 },
    ]);
    expect(buckets.d0_7).toBe(10000n);
    expect(buckets.d31_60).toBe(25000n);

    const chase = computeChasePriorityScore({
      balancePaisa: paisa(1200000),
      oldestUnpaidDays: 35,
      missedPromisesCount: 1,
      daysSinceLastPayment: 20,
    });
    expect(chase.score).toBeGreaterThanOrEqual(45);

    expect(
      computeGuardrailSuggestion({
        onTimePaymentsCount: 5,
        missedPromisesCount: 0,
        currentBalancePaisa: paisa(50000),
        creditLimitPaisa: paisa(200000),
      }).riskLevel
    ).toBe("LOW");

    const forecast = forecastWma28DaySeasonal({
      dailyUnitsThousandths: [1000, 2000, 3000],
      horizonDays: 14,
      currentStockThousandths: 12000,
    });
    expect(forecast.projectedDailyThousandths).toBeGreaterThan(1000);
    expect(forecast.daysUntilStockout).not.toBeNull();
  });

  it("property test: ageing buckets conserve total positive paisa", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            amountPaisa: fc.bigInt({ min: 0n, max: 1_000_000n }),
            ageDays: fc.integer({ min: 0, max: 200 }),
          }),
          { maxLength: 30 }
        ),
        (items) => {
          const buckets = computeAgeingBuckets(items);
          const sumBuckets =
            buckets.d0_7 + buckets.d8_30 + buckets.d31_60 + buckets.d61_90 + buckets.d90Plus;
          const sumInput = items.reduce((acc, i) => acc + i.amountPaisa, 0n);
          expect(sumBuckets).toBe(sumInput);
        }
      )
    );
  });
});
