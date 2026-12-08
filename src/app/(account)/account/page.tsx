import { cookies, headers } from "next/headers";
import Link from "next/link";
import { getServerTimestamp } from "@/lib/api";
import { requireUser } from "@/lib/auth-helpers";

export default async function AccountPage() {
  const user = await requireUser("/account");
  const headersList = await headers();
  const cookieStore = await cookies();

  const userAgent = headersList.get("user-agent") ?? "Unknown";
  const host = headersList.get("host") ?? "localhost";
  const cookieCount = cookieStore.getAll().length;
  const renderedAt = getServerTimestamp();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          URL: /account &bull; Dynamic Rendering (Authenticated)
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          Account Overview
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Signed in as <strong>{user.name}</strong> ({user.email}) &bull; Role:{" "}
          <span className="font-mono font-semibold">{user.role}</span>.
        </p>
      </div>

      <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold">Profile &amp; Request Details</h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-950">
            <dt className="text-xs font-mono uppercase text-zinc-500">Name</dt>
            <dd className="mt-1 font-semibold">{user.name}</dd>
          </div>
          <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-950">
            <dt className="text-xs font-mono uppercase text-zinc-500">Email</dt>
            <dd className="mt-1 font-mono text-xs">{user.email}</dd>
          </div>
          <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-950">
            <dt className="text-xs font-mono uppercase text-zinc-500">
              Rendered Timestamp
            </dt>
            <dd className="mt-1 font-mono font-semibold">{renderedAt}</dd>
          </div>
          <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-950">
            <dt className="text-xs font-mono uppercase text-zinc-500">
              Host / Cookies
            </dt>
            <dd className="mt-1 font-mono text-xs">
              {host} ({cookieCount} cookies)
            </dd>
          </div>
          <div className="rounded-lg bg-zinc-50 p-4 sm:col-span-2 dark:bg-zinc-950">
            <dt className="text-xs font-mono uppercase text-zinc-500">User-Agent</dt>
            <dd className="mt-1 break-all font-mono text-xs">{userAgent}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/orders"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            My Orders
          </Link>
          <Link
            href="/wishlist"
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            View Wishlist
          </Link>
        </div>
      </section>
    </div>
  );
}
