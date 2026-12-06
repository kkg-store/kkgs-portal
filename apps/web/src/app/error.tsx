"use client";

import { StatePanel } from "@dukaan/ui";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center justify-center px-6">
      <div className="w-full">
        <StatePanel
          kind="error"
          title="Something went wrong"
          description={error.message}
          action={
            <button
              type="button"
              onClick={reset}
              className="rounded-md bg-[var(--accent-pine)] px-4 py-2 text-sm font-medium text-white"
            >
              Try Again
            </button>
          }
        />
      </div>
    </main>
  );
}
