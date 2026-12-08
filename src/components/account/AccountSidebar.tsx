"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const accountNavItems = [
  { label: "My Orders", href: "/orders" },
  { label: "Wishlist", href: "/wishlist" },
  { label: "Profile & Session", href: "/account" },
  { label: "Shopping Cart", href: "/cart" },
] as const;

export default function AccountSidebar({
  userName,
  userEmail,
}: {
  userName: string;
  userEmail: string;
}) {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Account navigation"
      className="w-full shrink-0 space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm md:w-64 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <p className="text-xs font-mono uppercase tracking-wider text-zinc-500">
          Customer Account
        </p>
        <p className="mt-1 font-semibold text-zinc-900 dark:text-zinc-100">
          {userName}
        </p>
        <p className="truncate text-xs text-zinc-500">{userEmail}</p>
      </div>

      <nav className="space-y-1">
        {accountNavItems.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`block rounded-lg px-3 py-2 text-sm transition-colors ${
                active
                  ? "bg-zinc-900 font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
