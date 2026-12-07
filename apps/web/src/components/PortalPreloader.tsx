"use client";

import { useState } from "react";
import { TarazuPreloader } from "@dukaan/ui";

export function PortalPreloader() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <TarazuPreloader
      shopName="KKGS Portal"
      durationMs={950}
      onComplete={() => setVisible(false)}
    />
  );
}
