"use client";

import { useState } from "react";
import { Users } from "lucide-react";
import { Button, PageTransition, ShopCnicCard, StatusPill } from "@dukaan/ui";
import { formatPkr, paisa } from "@dukaan/domain";
import { BackofficeShell } from "../../../components/BackofficeShell";

export default function StaffPayrollPage() {
  const [payrollApproved, setPayrollApproved] = useState(false);

  const staff = [
    { id: "s1", name: "Kamran Ali", role: "CASHIER", payType: "MONTHLY", basePaisa: 3500000, workedDays: 26, netPaisa: 3500000 },
    { id: "s2", name: "Usman Raza", role: "PACKER", payType: "MONTHLY", basePaisa: 2800000, workedDays: 25, netPaisa: 2692308 },
    { id: "s3", name: "Zeeshan Khan", role: "RIDER", payType: "PER_DELIVERY", basePaisa: 2200000, workedDays: 26, netPaisa: 2940000 },
  ];

  const totalNet = staff.reduce((s, r) => s + r.netPaisa, 0);

  return (
    <BackofficeShell>
      <PageTransition className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
              Staff, Attendance &amp; Integer Payroll
            </h1>
            <p className="text-xs text-[var(--ink-secondary)]">
              Weekly rosters, geofenced/PIN attendance, and exact-paisa payroll runs.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusPill label={payrollApproved ? "PAYROLL LOCKED" : "DRAFT"} tone={payrollApproved ? "pine" : "amber"} />
            <Button
              size="sm"
              variant="primary"
              disabled={payrollApproved}
              onClick={() => setPayrollApproved(true)}
            >
              Approve &amp; Lock Payroll
            </Button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <ShopCnicCard
            role="OWNER"
            holderName="Haji Kamran"
            subtitle="Proprietor · Full Access"
            idNumber="42101-1000001-1"
          />
          <ShopCnicCard
            role="MANAGER"
            holderName="Kamran Ali"
            subtitle="Counter & Shift Lead"
            idNumber="42102-2044112-3"
          />
          <ShopCnicCard
            role="STAFF"
            holderName="Zeeshan Khan"
            subtitle="Mohalla Rider · Zone A"
            idNumber="42103-3099814-7"
          />
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
          <div className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--paper)] px-4 py-3 text-xs">
            <span className="inline-flex items-center gap-2 font-semibold">
              <Users className="h-4 w-4 text-[var(--kkgs-pine)]" />
              Current Month Payroll Preview
            </span>
            <span className="font-mono font-bold text-[var(--kkgs-pine)]">
              Total Net: {formatPkr(paisa(totalNet))}
            </span>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--line)] text-[var(--ink-muted)]">
              <tr>
                <th className="px-4 py-3">Staff Member</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Pay Scheme</th>
                <th className="px-4 py-3">Days</th>
                <th className="px-4 py-3">Net Payable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {staff.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3 font-semibold">{m.name}</td>
                  <td className="px-4 py-3 font-mono">{m.role}</td>
                  <td className="px-4 py-3">{m.payType}</td>
                  <td className="px-4 py-3 font-mono">{m.workedDays}/26</td>
                  <td className="px-4 py-3 font-mono font-bold text-[var(--kkgs-pine)]">
                    {formatPkr(paisa(m.netPaisa))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PageTransition>
    </BackofficeShell>
  );
}
