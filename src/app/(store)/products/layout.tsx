import { Suspense } from "react";
import ProductSidebar from "@/components/ProductSidebar";
import { getCachedCatalogFacets } from "@/lib/services/product.service";

/**
 * Shared layout for /products and /products/[id] routes.
 */
export default async function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const facets = await getCachedCatalogFacets();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10 md:flex-row md:items-start">
      <Suspense
        fallback={
          <div className="h-96 w-full shrink-0 animate-pulse rounded-2xl border border-zinc-200 bg-white md:w-64 dark:border-zinc-800 dark:bg-zinc-900" />
        }
      >
        <ProductSidebar facets={facets} />
      </Suspense>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
