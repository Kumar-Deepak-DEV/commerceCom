"use client";

import Link from "next/link";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-200 bg-white p-8 dark:border-red-900/60 dark:bg-slate-950"
    >
      <p className="text-xs font-mono uppercase tracking-wider text-red-600">
        Admin Error
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight">
        Unable to load admin view
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        {error.message || "Something went wrong while loading admin data."}
      </p>
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Retry
        </button>
        <Link
          href="/admin"
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
