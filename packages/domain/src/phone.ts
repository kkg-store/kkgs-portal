/**
 * Normalize Pakistani phone numbers to E.164 (+923XXXXXXXXX).
 */
export function normalizePkPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("92") && digits.length === 12) {
    return `+${digits}`;
  }
  if (digits.startsWith("03") && digits.length === 11) {
    return `+92${digits.slice(1)}`;
  }
  if (digits.startsWith("3") && digits.length === 10) {
    return `+92${digits}`;
  }
  return null;
}
