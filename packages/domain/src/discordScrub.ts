const PHONE_RE = /(?:\+?92|0)3\d{2}[\s-]?\d{7}/g;
const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const SECRET_RE = /(?:sk_|pk_|re_|whsec_|AIza)[A-Za-z0-9_\-]{8,}/g;

export function scrubDiscordTelemetry(input: string): string {
  return input
    .replace(SECRET_RE, "[REDACTED_SECRET]")
    .replace(EMAIL_RE, "[REDACTED_EMAIL]")
    .replace(PHONE_RE, "[REDACTED_PHONE]");
}
