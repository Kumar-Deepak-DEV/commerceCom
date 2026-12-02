import Link from "next/link";
import { cookies, headers } from "next/headers";
import { getServerTimestamp } from "@/lib/api";

export default async function AccountPage() {
  const headersList = await headers();
  const cookieStore = await cookies();

  const userAgent = headersList.get("user-agent") ?? "Unknown";
  const acceptLanguage = headersList.get("accept-language") ?? "Not specified";
  const host = headersList.get("host") ?? "localhost";
  const cookieCount = cookieStore.getAll().length;
  const renderedAt = getServerTimestamp();

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
        Route Group: (account) &bull; URL: /account &bull; Dynamic Rendering
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Account Overview</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        This page is dynamically rendered on every request using Next.js
        request-specific APIs (<code className="font-mono text-xs">headers()</code> and{" "}
        <code className="font-mono text-xs">cookies()</code>).
      </p>

      <section className="mt-8 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold">Request-Time Details</h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-950">
            <dt className="text-xs font-mono uppercase text-zinc-500">
              Rendered Timestamp
            </dt>
            <dd className="mt-1 font-mono font-semibold">{renderedAt}</dd>
          </div>
          <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-950">
            <dt className="text-xs font-mono uppercase text-zinc-500">Request Host</dt>
            <dd className="mt-1 font-mono font-semibold">{host}</dd>
          </div>
          <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-950">
            <dt className="text-xs font-mono uppercase text-zinc-500">
              Cookies Present
            </dt>
            <dd className="mt-1 font-mono font-semibold">{cookieCount}</dd>
          </div>
          <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-950">
            <dt className="text-xs font-mono uppercase text-zinc-500">
              Accept-Language
            </dt>
            <dd className="mt-1 truncate font-mono text-xs">{acceptLanguage}</dd>
          </div>
          <div className="rounded-lg bg-zinc-50 p-4 sm:col-span-2 dark:bg-zinc-950">
            <dt className="text-xs font-mono uppercase text-zinc-500">User-Agent</dt>
            <dd className="mt-1 break-all font-mono text-xs">{userAgent}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/products"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            Browse Products
          </Link>
          <Link
            href="/dashboard"
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Dashboard (Redirect Test)
          </Link>
        </div>
      </section>
    </div>
  );
}
