export interface ReminderEligibilityInput {
  partyOptedOut: boolean;
  khataPaused: boolean;
  hasOpenDispute: boolean;
  balancePaisa: bigint;
  minThresholdPaisa: bigint;
  daysOverdue: number;
  sentRecentlyWithinCooldown: boolean;
  dailyShopCapReached: boolean;
  isQuietHour: boolean;
  isJummaWindow: boolean;
  isHoliday: boolean;
}

export type ReminderSkipReason =
  | "OPTED_OUT"
  | "KHATA_PAUSED"
  | "OPEN_DISPUTE"
  | "ZERO_OR_ADVANCE_BALANCE"
  | "BELOW_MIN_THRESHOLD"
  | "NOT_OVERDUE"
  | "COOLDOWN_ACTIVE"
  | "DAILY_CAP_REACHED"
  | "QUIET_HOUR"
  | "JUMMA_WINDOW"
  | "SHOP_HOLIDAY";

export function evaluateReminderEligibility(
  input: ReminderEligibilityInput
): { eligible: true } | { eligible: false; reason: ReminderSkipReason } {
  if (input.partyOptedOut) return { eligible: false, reason: "OPTED_OUT" };
  if (input.khataPaused) return { eligible: false, reason: "KHATA_PAUSED" };
  if (input.hasOpenDispute) return { eligible: false, reason: "OPEN_DISPUTE" };
  if (input.balancePaisa <= 0n)
    return { eligible: false, reason: "ZERO_OR_ADVANCE_BALANCE" };
  if (input.balancePaisa < input.minThresholdPaisa)
    return { eligible: false, reason: "BELOW_MIN_THRESHOLD" };
  if (input.daysOverdue <= 0) return { eligible: false, reason: "NOT_OVERDUE" };
  if (input.sentRecentlyWithinCooldown)
    return { eligible: false, reason: "COOLDOWN_ACTIVE" };
  if (input.dailyShopCapReached)
    return { eligible: false, reason: "DAILY_CAP_REACHED" };
  if (input.isQuietHour) return { eligible: false, reason: "QUIET_HOUR" };
  if (input.isJummaWindow) return { eligible: false, reason: "JUMMA_WINDOW" };
  if (input.isHoliday) return { eligible: false, reason: "SHOP_HOLIDAY" };
  return { eligible: true };
}

const FORBIDDEN_HARSH_TERMS = [
  "shame",
  "legal action",
  "police",
  "blacklisted",
  "thief",
  "fraud",
  "defaulter",
  "court",
  "beizzat",
  "chor",
  "thana",
];

export function lintReminderTemplate(text: string): {
  valid: boolean;
  violations: string[];
} {
  const lower = text.toLowerCase();
  const violations = FORBIDDEN_HARSH_TERMS.filter((term) =>
    lower.includes(term)
  );
  return {
    valid: violations.length === 0,
    violations,
  };
}

export function buildWhatsAppLink(phoneE164: string, message: string): string {
  const digits = phoneE164.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
