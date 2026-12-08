"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const adminNavItems = [
  { label: "Dashboard", href: "/admin", exact: true },
  { label: "Orders", href: "/admin/orders", exact: false },
  { label: "Products", href: "/admin/products", exact: false },
  { label: "Users", href: "/admin/users", exact: false },
  { label: "Reviews", href: "/admin/reviews", exact: false },
] as const;

export default function AdminSidebar({
  adminName,
  adminEmail,
}: {
  adminName: string;
  adminEmail: string;
}) {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Admin navigation"
      className="flex w-full shrink-0 flex-col justify-between bg-slate-950 p-5 text-slate-100 md:min-h-screen md:w-64"
    >
      <div className="space-y-6">
        <div className="border-b border-slate-800 pb-4">
          <span className="inline-block rounded bg-indigo-500/20 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
            Admin Console
          </span>
          <p className="mt-2 text-lg font-bold tracking-tight text-white">
            CommerceCom
          </p>
          <p className="mt-1 truncate text-xs text-slate-400">
            {adminName} &bull; {adminEmail}
          </p>
        </div>

        <nav className="space-y-1">
          {adminNavItems.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`block rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-indigo-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-8 space-y-2 border-t border-slate-800 pt-4">
        <Link
          href="/"
          className="block rounded-lg border border-slate-700 px-3.5 py-2 text-center text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800"
        >
          &larr; Back to Storefront
        </Link>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/" })}
          className="w-full rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-950/60"
        >
          Sign Out
        </button>
      </div>
    </aside>
  );
}
