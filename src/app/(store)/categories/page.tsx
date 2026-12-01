import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function CategoriesPage() {
  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <Navbar />

      <main className="mx-auto max-w-4xl px-6 py-10">
        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          Route: /categories
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Product Categories</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Browse our main e-commerce product departments and drill down into nested subcategories.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <Link
            href="/categories/electronics"
            className="rounded-xl border border-zinc-200 bg-white p-6 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
          >
            <h2 className="text-lg font-semibold">Electronics &rarr;</h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Phones, audio gear, laptops, and smart devices.
            </p>
            <span className="mt-3 inline-block font-mono text-xs text-zinc-500">
              /categories/electronics
            </span>
          </Link>

          <Link
            href="/categories/electronics/mobile"
            className="rounded-xl border border-zinc-200 bg-white p-6 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
          >
            <h2 className="text-lg font-semibold">Electronics / Mobile &rarr;</h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Jump directly to smartphones and mobile accessories.
            </p>
            <span className="mt-3 inline-block font-mono text-xs text-zinc-500">
              /categories/electronics/mobile
            </span>
          </Link>
        </div>
      </main>
    </div>
  );
}
