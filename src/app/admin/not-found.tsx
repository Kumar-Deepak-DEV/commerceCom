import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-950">
      <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
        404 &bull; Not Found
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight">
        Admin resource not found
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        The requested product or order does not exist.
      </p>
      <Link
        href="/admin"
        className="mt-6 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
