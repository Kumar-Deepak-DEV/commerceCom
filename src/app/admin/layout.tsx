import Link from "next/link";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { requireAdminPage } from "@/lib/auth-helpers";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const result = await requireAdminPage("/admin");

  if (!result.authorized) {
    return (
      <div className="mx-auto max-w-xl px-6 py-16">
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-white p-8 shadow-sm dark:border-red-900/60 dark:bg-zinc-900"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-red-600 dark:text-red-400">
            403 &bull; Access Denied
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight">
            Administrator Access Required
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Signed in as <strong>{result.user.email}</strong> (role:{" "}
            <code className="font-mono">{result.user.role}</code>). Only{" "}
            <code className="font-mono">ADMIN</code> accounts can access the admin
            panel.
          </p>
          <div className="mt-6 flex gap-3">
            <Link
              href="/"
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900"
            >
              Return to Storefront
            </Link>
            <Link
              href="/orders"
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300"
            >
              My Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 text-slate-900 md:flex-row dark:bg-slate-900 dark:text-slate-100">
      <AdminSidebar
        adminName={result.user.name}
        adminEmail={result.user.email}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-slate-200 bg-white px-6 py-4 dark:border-slate-800 dark:bg-slate-950">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              CommerceCom Admin Workspace
            </p>
            <div className="flex items-center gap-3 text-xs">
              <Link
                href="/admin/products/new"
                className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700"
              >
                + New Product
              </Link>
              <Link
                href="/admin/orders?status=PENDING"
                className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Pending Orders
              </Link>
            </div>
          </div>
        </header>
        <div className="flex-1 p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
