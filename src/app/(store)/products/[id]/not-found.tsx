import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <p className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        404 &bull; Product Not Found
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
        We couldn&apos;t find that product
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        The requested product ID does not exist in our catalog or may have been removed.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/products"
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Browse All Products
        </Link>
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
