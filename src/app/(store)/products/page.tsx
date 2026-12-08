import { Suspense } from "react";
import ProductFilterClient from "@/components/ProductFilterClient";
import { getServerTimestamp } from "@/lib/api";
import {
  getCachedCatalogFacets,
  getCachedProducts,
} from "@/lib/services/product.service";

export const revalidate = 60;

interface ProductsPageProps {
  searchParams: Promise<{
    category?: string;
    subCategory?: string;
    subcategory?: string;
    brand?: string;
    minPrice?: string;
    maxPrice?: string;
    search?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const renderedAt = getServerTimestamp();

  const category = params.category?.trim() || "";
  const subCategory = (params.subCategory ?? params.subcategory)?.trim() || "";
  const brand = params.brand?.trim() || "";
  const search = params.search?.trim() || "";
  const sort = params.sort?.trim() || "";
  const minPriceRaw = params.minPrice?.trim() || "";
  const maxPriceRaw = params.maxPrice?.trim() || "";

  const minPrice = minPriceRaw ? Number(minPriceRaw) : undefined;
  const maxPrice = maxPriceRaw ? Number(maxPriceRaw) : undefined;
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  const [catalogData, facets] = await Promise.all([
    getCachedProducts({
      category: category || undefined,
      subCategory: subCategory || undefined,
      brand: brand || undefined,
      minPrice: minPrice !== undefined && Number.isFinite(minPrice) ? minPrice : undefined,
      maxPrice: maxPrice !== undefined && Number.isFinite(maxPrice) ? maxPrice : undefined,
      search: search || undefined,
      sort: sort || undefined,
      page,
      limit: 12,
    }),
    getCachedCatalogFacets(),
  ]);

  const categoriesList = facets.categories.map((c) => c.name);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          Rendering: ISR (revalidate = 60s) &bull; Generated at: {renderedAt}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Products Catalog</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Server-filtered and paginated from MongoDB ({catalogData.pagination.total}{" "}
          matching products), with interactive client-side filtering, cart, and wishlist
          controls below.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
            Loading product filters...
          </div>
        }
      >
        <ProductFilterClient
          key={JSON.stringify(params)}
          initialProducts={catalogData.products}
          serverPagination={catalogData.pagination}
          categoriesList={categoriesList}
          initialCategory={category}
          initialSubCategory={subCategory}
          initialBrand={brand}
          initialSearch={search}
          initialSort={sort}
          initialMinPrice={minPriceRaw}
          initialMaxPrice={maxPriceRaw}
        />
      </Suspense>
    </div>
  );
}
