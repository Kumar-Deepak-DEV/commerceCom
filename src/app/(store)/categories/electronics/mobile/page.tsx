import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function MobileCategoryPage() {
  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <Navbar />

      <main className="mx-auto max-w-4xl px-6 py-10">
        <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-sm text-zinc-500">
          <Link href="/categories" className="hover:underline">
            Categories
          </Link>
          <span>/</span>
          <Link href="/categories/electronics" className="hover:underline">
            Electronics
          </Link>
          <span>/</span>
          <span className="font-medium text-zinc-900 dark:text-zinc-100">Mobile</span>
        </nav>

        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          Nested Route (Level 3): /categories/electronics/mobile
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Mobile Electronics</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Smartphones, cases, chargers, and wireless mobile accessories.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/products/mobile-pro-x"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            View Sample Product (mobile-pro-x)
          </Link>
          <Link
            href="/categories/electronics"
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            &larr; Back to Electronics
          </Link>
        </div>
      </main>
    </div>
  );
}
