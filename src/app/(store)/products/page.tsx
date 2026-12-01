import Link from "next/link";
import Navbar from "@/components/Navbar";

function getQueryParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

const sampleProductIds = ["101", "202", "wireless-headphones", "laptop-pro"];

const sampleQueryLinks = [
  { label: "Clear filters", href: "/products" },
  { label: "search=phone", href: "/products?search=phone" },
  { label: "page=2&sort=price-asc", href: "/products?page=2&sort=price-asc" },
  {
    label: "search=laptop&page=3&sort=newest",
    href: "/products?search=laptop&page=3&sort=newest",
  },
];

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedSearchParams = await searchParams;
  const search = getQueryParam(resolvedSearchParams.search);
  const page = getQueryParam(resolvedSearchParams.page);
  const sort = getQueryParam(resolvedSearchParams.sort);

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <Navbar />

      <main className="mx-auto max-w-4xl px-6 py-10">
        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          Route Group: (store) &bull; URL: /products
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Products Catalog</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Browse our product catalog and inspect URL search parameters in real time.
        </p>

        <section className="mt-8 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-lg font-semibold">Active Search Parameters</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-950">
              <dt className="text-xs font-mono uppercase text-zinc-500">search</dt>
              <dd className="mt-1 text-base font-semibold">
                {search ?? "Not provided"}
              </dd>
            </div>
            <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-950">
              <dt className="text-xs font-mono uppercase text-zinc-500">page</dt>
              <dd className="mt-1 text-base font-semibold">
                {page ?? "Not provided (default: 1)"}
              </dd>
            </div>
            <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-950">
              <dt className="text-xs font-mono uppercase text-zinc-500">sort</dt>
              <dd className="mt-1 text-base font-semibold">
                {sort ?? "Not provided (default)"}
              </dd>
            </div>
          </dl>

          <div className="mt-6">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500">
              Test Search Parameter Combinations
            </p>
            <div className="flex flex-wrap gap-2">
              {sampleQueryLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-lg border border-zinc-300 px-3 py-1.5 font-mono text-xs text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-lg font-semibold">Product Detail Links (Dynamic [id])</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Select a product ID below to visit its dynamic detail route.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {sampleProductIds.map((id) => (
              <Link
                key={id}
                href={`/products/${id}`}
                className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
              >
                <div>
                  <p className="font-semibold">Product: {id}</p>
                  <p className="mt-1 font-mono text-xs text-zinc-500">/products/{id}</p>
                </div>
                <span className="text-sm text-zinc-400">&rarr;</span>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
