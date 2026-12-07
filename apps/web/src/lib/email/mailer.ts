import nodemailer from "nodemailer";

export interface SendMailResult {
  sent: boolean;
  provider: "gmail-smtp" | "resend" | "none";
  error?: string;
}

/**
 * Sends transactional or cart/order emails using Gmail SMTP first
 * (free, 500/day, no custom domain needed), with Resend as fallback.
 */
export async function sendPortalEmail(params: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}): Promise<SendMailResult> {
  const { to, subject, text, html } = params;
  const gmailUser = process.env.GMAIL_USER;
  const gmailPass = process.env.GMAIL_APP_PASSWORD;

  // 1. Gmail SMTP (Primary — no domain required)
  if (gmailUser && gmailPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
          user: gmailUser,
          pass: gmailPass.replace(/\s+/g, ""),
        },
      });
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || `KKGS Portal <${gmailUser}>`,
        to,
        subject,
        text,
        html: html || `<p>${text.replace(/\n/g, "<br/>")}</p>`,
      });
      return { sent: true, provider: "gmail-smtp" };
    } catch (err) {
      return {
        sent: false,
        provider: "gmail-smtp",
        error: err instanceof Error ? err.message : "Gmail SMTP error",
      };
    }
  }

  // 2. Resend Fallback
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || "KKGS Portal <onboarding@resend.dev>",
          to,
          subject,
          text,
          html: html || `<p>${text}</p>`,
        }),
      });
      if (res.ok) return { sent: true, provider: "resend" };
    } catch {
      // fall through
    }
  }

  return { sent: false, provider: "none" };
}
