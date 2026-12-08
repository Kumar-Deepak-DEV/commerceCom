import Link from "next/link";
import { getCachedCatalogFacets } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function CategoriesPage() {
  const facets = await getCachedCatalogFacets();

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-6 py-10">
      <div>
        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          Route: /categories &bull; ISR (60s)
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Product Categories</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Explore our product departments and drill down into subcategories powered by
          MongoDB.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {facets.categories.map((cat) => {
          const catSlug = encodeURIComponent(cat.name.toLowerCase());
          return (
            <div
              key={cat.name}
              className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div>
                <Link
                  href={`/categories/${catSlug}`}
                  className="text-lg font-semibold text-zinc-900 hover:underline dark:text-zinc-100"
                >
                  {cat.name} &rarr;
                </Link>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {cat.count} products
                </p>
              </div>

              {cat.subCategories.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                  {cat.subCategories.slice(0, 5).map((sub) => (
                    <Link
                      key={sub}
                      href={`/categories/${catSlug}/${encodeURIComponent(sub.toLowerCase())}`}
                      className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                    >
                      {sub}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
