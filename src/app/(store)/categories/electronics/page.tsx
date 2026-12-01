import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function ElectronicsCategoryPage() {
  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <Navbar />

      <main className="mx-auto max-w-4xl px-6 py-10">
        <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-sm text-zinc-500">
          <Link href="/categories" className="hover:underline">
            Categories
          </Link>
          <span>/</span>
          <span className="font-medium text-zinc-900 dark:text-zinc-100">Electronics</span>
        </nav>

        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          Nested Route (Level 2): /categories/electronics
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Electronics</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Explore electronics subcategories, consumer devices, and accessories.
        </p>

        <div className="mt-8 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-lg font-semibold">Subcategories</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/categories/electronics/mobile"
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Mobile Devices &rarr;
            </Link>
            <Link
              href="/categories"
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              &larr; All Categories
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
