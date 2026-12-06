"use client";

import React, { useState } from "react";

export function LanguageSwitcher() {
  const [lang, setLang] = useState<"en" | "ur">("en");

  function toggle(next: "en" | "ur") {
    setLang(next);
    document.documentElement.lang = next;
    document.documentElement.dir = next === "ur" ? "rtl" : "ltr";
  }

  return (
    <div className="inline-flex rounded-md border border-[#c8c0b0] bg-[#faf8f4] p-0.5 text-xs">
      <button
        type="button"
        onClick={() => toggle("en")}
        className={`rounded px-2.5 py-1 font-medium ${
          lang === "en" ? "bg-[#1b5e3b] text-white" : "text-[#42544b]"
        }`}
      >
        EN (LTR)
      </button>
      <button
        type="button"
        onClick={() => toggle("ur")}
        className={`rounded px-2.5 py-1 font-medium ${
          lang === "ur" ? "bg-[#1b5e3b] text-white" : "text-[#42544b]"
        }`}
      >
        اردو (RTL)
      </button>
    </div>
  );
}
