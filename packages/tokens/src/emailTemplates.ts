export function buildOtpEmailAscii(params: {
  shopName?: string;
  recipientEmail: string;
  code: string;
  purpose: "SIGN_IN" | "SIGN_UP" | "RESET_PASSWORD";
}): { subject: string; asciiLines: string[]; htmlPreview: string } {
  const shop = params.shopName ?? "KKGS · Kamran Karyana General Store";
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

  const htmlPreview = `<div style="font-family:system-ui,sans-serif;background:#F6F7F6;color:#2C423F;padding:20px;border:2px solid #2C423F;border-radius:14px;"><div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;"><span style="display:inline-block;background:#2C423F;color:#FFFFFF;font-weight:900;padding:6px 10px;border-radius:8px;border:2px solid #B8923A;letter-spacing:1px;">KKGS</span><strong style="font-size:14px;">Kamran Karyana General Store</strong></div><pre style="font-family:monospace;background:#FFFFFF;color:#2C423F;padding:14px;border:1px solid #C8D3D0;border-radius:8px;margin:0;">${asciiLines.join("\n")}</pre></div>`;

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
  const shop = params.shopName ?? "KKGS · Kamran Karyana General Store";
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
