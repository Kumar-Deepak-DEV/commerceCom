import Image from "next/image";
import Link from "next/link";
import WishlistButton from "@/components/store/WishlistButton";
import { getCachedCatalogFacets, getCachedProducts } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function StoreHomePage() {
  const [featuredRes, newestRes, facets] = await Promise.all([
    getCachedProducts({ sort: "rating", limit: 4 }),
    getCachedProducts({ sort: "newest", limit: 4 }),
    getCachedCatalogFacets(),
  ]);

  const topCategories = facets.categories.slice(0, 6);

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-6 py-10">
      {/* Hero Section */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm sm:p-12 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          CommerceCom Storefront &bull; ISR (60s)
        </p>
        <h1 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight sm:text-5xl">
          Everyday tech, home essentials, and curated gear.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-zinc-600 dark:text-zinc-400">
          Browse thousands of products backed by MongoDB, enjoy persistent guest &amp;
          account carts, Cash on Delivery checkout, order tracking, and verified buyer
          reviews.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/products"
            className="rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            Shop All Products
          </Link>
          <Link
            href="/categories/electronics"
            className="rounded-lg border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            Browse Electronics
          </Link>
          <Link
            href="/cart"
            className="rounded-lg border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            View Cart
          </Link>
        </div>
      </section>

      {/* Categories Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight">Shop by Category</h2>
          <Link
            href="/categories"
            className="text-sm font-medium text-zinc-600 underline hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            All Categories &rarr;
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topCategories.map((cat) => (
            <Link
              key={cat.name}
              href={`/categories/${encodeURIComponent(cat.name.toLowerCase())}`}
              className="group flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-5 transition-all hover:border-zinc-400 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
            >
              <div>
                <h3 className="font-semibold text-zinc-900 group-hover:underline dark:text-zinc-100">
                  {cat.name}
                </h3>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {cat.count} products
                  {cat.subCategories.length > 0
                    ? ` • ${cat.subCategories.slice(0, 2).join(", ")}`
                    : ""}
                </p>
              </div>
              <span className="text-sm text-zinc-400">&rarr;</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight">Featured Top-Rated</h2>
          <Link
            href="/products?sort=rating"
            className="text-sm font-medium text-zinc-600 underline hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            View Top Rated &rarr;
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredRes.products.map((product) => (
            <div
              key={product.id}
              className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
            >
              <Link href={`/products/${product.id}`} className="block bg-zinc-100 p-3 dark:bg-zinc-950">
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  width={400}
                  height={300}
                  unoptimized
                  className="h-40 w-full rounded-lg object-cover"
                />
              </Link>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {product.category}
                  </p>
                  <Link
                    href={`/products/${product.id}`}
                    className="mt-1 block text-sm font-semibold hover:underline"
                  >
                    {product.name}
                  </Link>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                  <div>
                    <span className="font-bold text-zinc-900 dark:text-zinc-50">
                      ${product.price}
                    </span>
                    <span className="ml-2 text-xs text-zinc-500">
                      ★ {product.rating.toFixed(1)}
                    </span>
                  </div>
                  <WishlistButton productId={product.id} compact />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight">New Arrivals</h2>
          <Link
            href="/products?sort=newest"
            className="text-sm font-medium text-zinc-600 underline hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Browse Newest &rarr;
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {newestRes.products.map((product) => (
            <div
              key={product.id}
              className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
            >
              <Link href={`/products/${product.id}`} className="block bg-zinc-100 p-3 dark:bg-zinc-950">
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  width={400}
                  height={300}
                  unoptimized
                  className="h-40 w-full rounded-lg object-cover"
                />
              </Link>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {product.brand}
                  </p>
                  <Link
                    href={`/products/${product.id}`}
                    className="mt-1 block text-sm font-semibold hover:underline"
                  >
                    {product.name}
                  </Link>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                  <span className="font-bold text-zinc-900 dark:text-zinc-50">
                    ${product.price}
                  </span>
                  <WishlistButton productId={product.id} compact />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
