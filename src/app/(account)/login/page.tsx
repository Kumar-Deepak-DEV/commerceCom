import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <Navbar />

      <main className="mx-auto max-w-xl px-6 py-12">
        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          Route Group: (account) &bull; URL: /login
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Sign In</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          You were redirected here because the dashboard login condition is currently{" "}
          <code className="rounded bg-zinc-200 px-1.5 py-0.5 font-mono text-xs dark:bg-zinc-800">
            false
          </code>
          .
        </p>

        <div className="mt-8 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Authentication is not implemented in this assignment. Return to the
            storefront using the links below.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/"
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Back to Home
            </Link>
            <Link
              href="/products"
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Browse Products
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
