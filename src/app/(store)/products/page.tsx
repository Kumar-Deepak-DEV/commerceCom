import Image from "next/image";
import Link from "next/link";
import { products } from "@/data/products";

function getQueryParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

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

  const normalizedQuery = search?.trim().toLowerCase() ?? "";
  const filteredProducts = normalizedQuery
    ? products.filter((product) =>
        [product.id, product.name, product.description, product.brand, product.category]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery)
      )
    : [...products];

  if (sort === "price-asc") {
    filteredProducts.sort((a, b) => a.price - b.price);
  } else if (sort === "price-desc") {
    filteredProducts.sort((a, b) => b.price - a.price);
  }

  return (
    <div>
      <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
        Route Group: (store) &bull; URL: /products
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Products Catalog</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Browse server-rendered products and inspect URL search parameters in real time.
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
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            Products ({filteredProducts.length})
          </h2>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Server Component Listing
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="mt-4 rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            <p>No products matched search query &ldquo;{search}&rdquo;.</p>
            <Link
              href="/products"
              className="mt-3 inline-block font-medium text-zinc-900 underline dark:text-zinc-100"
            >
              Reset filters
            </Link>
          </div>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            {filteredProducts.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.id}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-all hover:border-zinc-400 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
              >
                <div className="bg-zinc-100 p-4 dark:bg-zinc-950">
                  <Image
                    src={product.images[0]}
                    alt={product.name}
                    width={600}
                    height={400}
                    unoptimized
                    className="h-44 w-full rounded-lg object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                      <span>{product.brand}</span>
                      <span>{product.category}</span>
                    </div>
                    <h3 className="mt-1 text-lg font-semibold group-hover:underline">
                      {product.name}
                    </h3>
                    <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
                      {product.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-sm dark:border-zinc-800">
                    <span className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                      ${product.price}
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      ★ {product.rating.toFixed(1)} &bull; {product.stock} in stock
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
