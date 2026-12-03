import { Suspense } from "react";
import ProductFilterBridge from "@/components/ProductFilterBridge";
import { fetchProducts, getServerTimestamp } from "@/lib/api";

export const revalidate = 60;

export default async function ProductsPage() {
  const renderedAt = getServerTimestamp();

  const [generalData, electronicsData] = await Promise.all([
    fetchProducts({ limit: 48 }),
    fetchProducts({ category: "Electronics", limit: 36 }),
  ]);

  const seenIds = new Set<string>();
  const combinedProducts = [...generalData.products, ...electronicsData.products].filter(
    (product) => {
      if (seenIds.has(product.id)) return false;
      seenIds.add(product.id);
      return true;
    }
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          Rendering: ISR (revalidate = 60s) &bull; Generated at: {renderedAt}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Products Catalog</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Initial products are fetched on the server via ISR (60-second revalidation)
          from MongoDB ({generalData.pagination.total} total products), with
          interactive client-side filtering, search, and Route Handler refresh below.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
            Loading product filters...
          </div>
        }
      >
        <ProductFilterBridge
          initialProducts={combinedProducts}
          totalCatalogCount={generalData.pagination.total}
        />
      </Suspense>
    </div>
  );
}
