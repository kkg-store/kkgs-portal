"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock } from "lucide-react";
import { Button, PIXEL_FPS, PixelSprite, StatusPill } from "@dukaan/ui";

export default function StaffWorkAppPage() {
  const [checkedIn, setCheckedIn] = useState(false);
  const [tasks, setTasks] = useState([
    { id: "t1", title: "Sanitize Counter & Barcode Scanner", done: true },
    { id: "t2", title: "Verify Milk & Dairy FEFO Expiry Dates", done: false },
    { id: "t3", title: "Count Opening Drawer Float (Rs 5,000)", done: true },
  ]);

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/app" className="text-xs font-semibold text-[var(--kkgs-pine)]">
        &larr; Backoffice
      </Link>
      <div className="mt-3 flex items-center justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
            Staff Work App (/me/work)
          </h1>
          <p className="text-xs text-[var(--ink-secondary)]">
            Kamran Ali (Cashier) · 2-Tap Attendance &amp; Checklists (S18)
          </p>
        </div>
        <PixelSprite name="clock" size={28} fps={PIXEL_FPS.crisp} animate={checkedIn} />
      </div>

      <div className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
        <div className="flex items-center justify-between">
          <div>
            <StatusPill
              label={checkedIn ? "CHECKED IN · ON SHIFT" : "NOT CHECKED IN"}
              tone={checkedIn ? "pine" : "neutral"}
            />
            <p className="mt-2 text-xs text-[var(--ink-muted)]">
              Morning Shift (08:00 – 16:00) · Geofence: Inside Shop
            </p>
          </div>
          <Button
            variant={checkedIn ? "secondary" : "primary"}
            onClick={() => setCheckedIn((c) => !c)}
          >
            <Clock className="h-4 w-4" />
            {checkedIn ? "Check Out" : "Check In Now"}
          </Button>
        </div>
      </div>

      <section className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
        <h2 className="text-sm font-bold">Opening Shift Checklist (S18)</h2>
        <ul className="mt-3 space-y-2 text-xs">
          {tasks.map((t) => (
            <li
              key={t.id}
              className="flex items-center justify-between rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3 py-2.5"
            >
              <span className={t.done ? "line-through text-[var(--ink-muted)]" : "font-medium"}>
                {t.title}
              </span>
              <button
                type="button"
                onClick={() =>
                  setTasks((prev) =>
                    prev.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x))
                  )
                }
                className="inline-flex items-center gap-1 font-semibold text-[var(--kkgs-pine)]"
              >
                <CheckCircle2 className="h-4 w-4" />
                {t.done ? "Done" : "Mark Done"}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
