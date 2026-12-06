import type { Metadata } from "next";
import { Bricolage_Grotesque, JetBrains_Mono, Onest, Pixelify_Sans } from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@dukaan/ui";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const onest = Onest({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const pixelify = Pixelify_Sans({
  subsets: ["latin"],
  variable: "--font-pixel",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "KKGS Portal — Unified Neighborhood Commerce & Khata System",
  description:
    "Run Counter POS, SHA-256 hash-chained Khata, online storefront, WhatsApp orders, mohalla delivery, and staff payroll from a single source of truth.",
};

export default function LandingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${bricolage.variable} ${onest.variable} ${pixelify.variable} ${jetbrains.variable}`}
    >
      <body className="bg-[var(--paper)] font-[family-name:var(--font-sans)] text-[var(--ink)] antialiased">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
