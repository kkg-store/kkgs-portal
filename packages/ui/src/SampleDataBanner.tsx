import React from "react";

export function SampleDataBanner({
  onPurge,
}: {
  onPurge?: () => void;
}) {
  return (
    <div
      role="status"
      className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#fde68a] bg-[#fef3c7] px-4 py-2 text-xs text-[#92400e]"
    >
      <span>
        <strong>Sample Data Mode:</strong> Viewing seeded demo records (
        <code>isSample: true</code>).
      </span>
      {onPurge ? (
        <button
          type="button"
          onClick={onPurge}
          className="rounded border border-[#b45309] bg-[var(--surface)] px-2.5 py-1 font-medium text-[#b45309] hover:bg-[#fef3c7]"
        >
          Purge Sample Data
        </button>
      ) : null}
    </div>
  );
}
