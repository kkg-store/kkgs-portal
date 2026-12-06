"use client";

import React, { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Boxes,
  Calculator,
  ClipboardList,
  MessageSquare,
  PackageCheck,
  Settings,
  Shield,
  ShoppingBag,
  Store,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import { AppShell, SampleDataBanner, type NavItem } from "@dukaan/ui";
import { AiCopilotDrawer } from "./AiCopilotDrawer";

const NAV_ITEMS: NavItem[] = [
  { href: "/app", label: "Home Dashboard", icon: <Store className="h-4 w-4" strokeWidth={1.75} /> },
  { href: "/app/onboarding", label: "Setup Wizard", icon: <Shield className="h-4 w-4" strokeWidth={1.75} /> },
  { href: "/counter", label: "Counter POS", icon: <Calculator className="h-4 w-4" strokeWidth={1.75} /> },
  { href: "/app/khata", label: "Khata Ledger", icon: <BookOpen className="h-4 w-4" strokeWidth={1.75} /> },
  { href: "/app/orders", label: "Orders Board", icon: <ClipboardList className="h-4 w-4" strokeWidth={1.75} />, badge: "3" },
  { href: "/app/catalog", label: "Catalog & Units", icon: <ShoppingBag className="h-4 w-4" strokeWidth={1.75} /> },
  { href: "/app/inventory", label: "Inventory & FEFO", icon: <Boxes className="h-4 w-4" strokeWidth={1.75} /> },
  { href: "/pack", label: "Packer Queue", icon: <PackageCheck className="h-4 w-4" strokeWidth={1.75} /> },
  { href: "/rider", label: "Rider Dispatch", icon: <Truck className="h-4 w-4" strokeWidth={1.75} /> },
  { href: "/app/staff", label: "Staff & Payroll", icon: <Users className="h-4 w-4" strokeWidth={1.75} /> },
  { href: "/app/finance", label: "Cashbook & Finance", icon: <Wallet className="h-4 w-4" strokeWidth={1.75} /> },
  { href: "/app/comms", label: "Polite Reminders", icon: <MessageSquare className="h-4 w-4" strokeWidth={1.75} /> },
  { href: "/app/reports", label: "Reports & Sparks", icon: <BarChart3 className="h-4 w-4" strokeWidth={1.75} /> },
  { href: "/app/settings", label: "Shop Settings", icon: <Settings className="h-4 w-4" strokeWidth={1.75} /> },
  { href: "/s/al-noor", label: "Storefront", icon: <Store className="h-4 w-4" strokeWidth={1.75} /> },
  { href: "/admin", label: "Platform Admin", icon: <Shield className="h-4 w-4" strokeWidth={1.75} /> },
];

export function BackofficeShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [aiOpen, setAiOpen] = useState(false);

  return (
    <AppShell
      activeHref={pathname}
      navItems={NAV_ITEMS}
      onNavigate={(href) => router.push(href)}
      onOpenAi={() => setAiOpen(true)}
    >
      <SampleDataBanner />
      {children}
      <AiCopilotDrawer open={aiOpen} onClose={() => setAiOpen(false)} />
    </AppShell>
  );
}
