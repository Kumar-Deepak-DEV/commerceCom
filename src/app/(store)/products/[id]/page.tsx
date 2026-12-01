import Link from "next/link";
import Navbar from "@/components/Navbar";
import BackButton from "@/components/BackButton";

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <Navbar />

      <main className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          Dynamic Route: /products/[id]
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Product Details</h1>

        <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Product ID</p>
          <p className="mt-1 font-mono text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            {id}
          </p>
          <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
            Displaying details page for product identifier{" "}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs dark:bg-zinc-800">
              {id}
            </code>
            .
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <BackButton />
            <Link
              href="/products"
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              All Products
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
