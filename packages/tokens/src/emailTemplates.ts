export function buildOtpEmailAscii(params: {
  shopName?: string;
  recipientEmail: string;
  code: string;
  purpose: "SIGN_IN" | "SIGN_UP" | "RESET_PASSWORD";
}): { subject: string; asciiLines: string[]; htmlPreview: string } {
  const shop = params.shopName ?? "KKGS Dukaan";
  const label =
    params.purpose === "SIGN_UP"
      ? "WELCOME VERIFY OTP"
      : params.purpose === "RESET_PASSWORD"
      ? "PASSWORD RESET OTP"
      : "SIGN-IN VERIFY OTP";

  const asciiLines = [
    "+--------------------------------------+",
    `|  ${shop.slice(0, 34).padEnd(34, " ")}  |`,
    `|  ${label.padEnd(34, " ")}  |`,
    "+--------------------------------------+",
    `|  CODE:  [ ${params.code} ]                   |`,
    `|  TO:    ${params.recipientEmail.slice(0, 27).padEnd(27, " ")}  |`,
    "|  VALID: 10 MINUTES · DO NOT SHARE    |",
    "+--------------------------------------+",
  ];

  const htmlPreview = `<pre style="font-family:monospace;background:#09090b;color:#fafafa;padding:16px;border:1px solid #3b82f6;border-radius:8px;">${asciiLines.join("\n")}</pre>`;

  return {
    subject: `[${shop}] Your OTP Code: ${params.code}`,
    asciiLines,
    htmlPreview,
  };
}

export function buildOrderEmailAscii(params: {
  shopName?: string;
  orderCode: string;
  totalLabel: string;
}): string[] {
  const shop = params.shopName ?? "KKGS Dukaan";
  return [
    "+--------------------------------------+",
    `|  ${shop.slice(0, 34).padEnd(34, " ")}  |`,
    "|  ORDER CONFIRMED & PACKING           |",
    "+--------------------------------------+",
    `|  ORDER: ${params.orderCode.padEnd(27, " ")}  |`,
    `|  TOTAL: ${params.totalLabel.padEnd(27, " ")}  |`,
    "+--------------------------------------+",
  ];
}
