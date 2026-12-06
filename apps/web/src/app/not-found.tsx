import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 text-center">
      <h1 className="text-3xl font-bold">404</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        Page not found.
      </p>
      <Link
        href="/"
        className="mt-4 rounded-md bg-[var(--accent-pine)] px-4 py-2 text-sm font-medium text-white"
      >
        Go Home
      </Link>
    </main>
  );
}
