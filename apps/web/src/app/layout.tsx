import type { Metadata } from "next";
import { Bricolage_Grotesque, JetBrains_Mono, Onest, Pixelify_Sans } from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@dukaan/ui";
import { PortalPreloader } from "../components/PortalPreloader";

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
  title: "KKGS Portal",
  description: "Unified hybrid commerce and operations system",
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({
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
        <MotionProvider>
          <PortalPreloader />
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
