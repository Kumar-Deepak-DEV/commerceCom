import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
      <p className="text-xs font-mono uppercase tracking-wider text-zinc-500">
        404 &bull; Order Not Found
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight">
        We couldn&apos;t find that order
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        The order does not exist or belongs to a different account.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/orders"
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900"
        >
          Back to My Orders
        </Link>
        <Link
          href="/products"
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300"
        >
          Browse Products
        </Link>
      </div>
    </div>
  );
}
