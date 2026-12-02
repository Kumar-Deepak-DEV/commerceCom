"use client";

import Link from "next/link";
import { useEffect } from "react";

interface ProductsErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
  retry?: () => void;
}

/**
 * Route-level error boundary for the products section with retry/reset support.
 */
export default function ProductsError({
  error,
  reset,
  retry,
}: ProductsErrorProps) {
  useEffect(() => {
    console.error("Products route error:", error);
  }, [error]);

  const handleRetry = () => {
    if (retry) {
      retry();
      return;
    }
    reset();
  };

  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-200 bg-white p-8 shadow-sm dark:border-red-900/60 dark:bg-zinc-900"
    >
      <p className="text-xs font-mono uppercase tracking-wider text-red-600 dark:text-red-400">
        Unable to Load Products
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
        Something went wrong while fetching product data
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        {error.message || "The product service is temporarily unavailable. Please try again."}
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleRetry}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
