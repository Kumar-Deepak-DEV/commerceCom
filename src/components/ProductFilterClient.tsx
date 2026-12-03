"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product, ProductsApiResponse } from "@/types/product";

interface ProductFilterClientProps {
  initialProducts: Product[];
  totalCatalogCount: number;
  initialCategory?: string;
  initialSubCategory?: string;
  initialSearch?: string;
  initialSort?: string;
  initialPage?: number;
}

const ITEMS_PER_PAGE = 12;

/**
 * Client Component providing interactive filtering, searching, sorting, and pagination
 * over the initial ISR-fetched product list.
 */
export default function ProductFilterClient({
  initialProducts,
  totalCatalogCount,
  initialCategory = "",
  initialSubCategory = "",
  initialSearch = "",
  initialSort = "",
  initialPage = 1,
}: ProductFilterClientProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [totalCount, setTotalCount] = useState<number>(totalCatalogCount);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiFeedback, setApiFeedback] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [subCategory, setSubCategory] = useState(initialSubCategory);
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(initialPage);

  const categories = useMemo(() => {
    const unique = new Set(products.map((p) => p.category).filter(Boolean));
    return Array.from(unique).sort();
  }, [products]);

  const subCategories = useMemo(() => {
    const normalizedCat = category.trim().toLowerCase();
    const scoped = normalizedCat
      ? products.filter(
          (p) => (p.category || "").toLowerCase() === normalizedCat
        )
      : products;
    const unique = new Set(
      scoped.map((p) => p.subCategory).filter((val): val is string => Boolean(val))
    );
    return Array.from(unique).sort();
  }, [products, category]);

  const filteredProducts = useMemo(() => {
    const normalizedCat = category.trim().toLowerCase();
    const normalizedSub = subCategory.trim().toLowerCase();
    const normalizedSearch = search.trim().toLowerCase();

    let result = products.filter((product) => {
      if (normalizedCat && product.category.toLowerCase() !== normalizedCat) {
        return false;
      }
      if (
        normalizedSub &&
        (product.subCategory || "").toLowerCase() !== normalizedSub
      ) {
        return false;
      }
      if (normalizedSearch) {
        const haystack = [
          product.id,
          product.name,
          product.description,
          product.brand,
          product.category,
          product.subCategory ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(normalizedSearch)) {
          return false;
        }
      }
      return true;
    });

    if (sort === "price-asc") {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sort === "price-desc") {
      result = [...result].sort((a, b) => b.price - a.price);
    } else if (sort === "rating") {
      result = [...result].sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [products, category, subCategory, search, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const handleSyncFromApi = async () => {
    setApiLoading(true);
    setApiError(null);
    setApiFeedback(null);

    try {
      const params = new URLSearchParams({ limit: "60" });
      if (category.trim()) {
        params.set("category", category.trim());
      }
      const response = await fetch(`/api/products?${params.toString()}`, {
        cache: "no-store",
      });
      const payload = (await response.json()) as ProductsApiResponse & {
        error?: string;
      };

      if (!response.ok) {
        setApiError(payload.error || `Failed to refresh catalog (HTTP ${response.status}).`);
        return;
      }

      setProducts(payload.products);
      setTotalCount(payload.pagination.total);
      setPage(1);
      setApiFeedback(
        `Loaded ${payload.products.length} products from GET /api/products.`
      );
    } catch {
      setApiError("Network error while calling GET /api/products.");
    } finally {
      setApiLoading(false);
    }
  };

  const handleReset = () => {
    setSearch("");
    setCategory("");
    setSubCategory("");
    setSort("");
    setPage(1);
    setProducts(initialProducts);
    setTotalCount(totalCatalogCount);
    setApiFeedback(null);
    setApiError(null);
  };

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">
            Filter &amp; Search Products (Client-Side)
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={apiLoading}
              onClick={handleSyncFromApi}
              className="rounded-lg border border-zinc-300 px-3 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {apiLoading ? "Refreshing..." : "Refresh via GET /api/products"}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-medium text-zinc-600 underline hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {apiFeedback && (
          <p role="status" className="mt-3 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            {apiFeedback}
          </p>
        )}
        {apiError && (
          <p role="alert" className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
            {apiError}
          </p>
        )}

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="product-search"
              className="mb-1 block text-xs font-mono uppercase text-zinc-500"
            >
              Search
            </label>
            <input
              id="product-search"
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Name, brand, keyword..."
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
            />
          </div>

          <div>
            <label
              htmlFor="product-category"
              className="mb-1 block text-xs font-mono uppercase text-zinc-500"
            >
              Category
            </label>
            <select
              id="product-category"
              value={
                categories.find(
                  (c) => c.toLowerCase() === category.trim().toLowerCase()
                ) ?? ""
              }
              onChange={(e) => {
                setCategory(e.target.value);
                setSubCategory("");
                setPage(1);
              }}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="product-subcategory"
              className="mb-1 block text-xs font-mono uppercase text-zinc-500"
            >
              Subcategory
            </label>
            <select
              id="product-subcategory"
              value={
                subCategories.find(
                  (s) => s.toLowerCase() === subCategory.trim().toLowerCase()
                ) ?? ""
              }
              onChange={(e) => {
                setSubCategory(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
            >
              <option value="">All Subcategories</option>
              {subCategories.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="product-sort"
              className="mb-1 block text-xs font-mono uppercase text-zinc-500"
            >
              Sort
            </label>
            <select
              id="product-sort"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
            >
              <option value="">Default</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">
            Showing {paginatedProducts.length} of {filteredProducts.length} loaded products
          </h2>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Total in MongoDB catalog: {totalCount} &bull; Page {safePage} / {totalPages}
          </span>
        </div>

        {paginatedProducts.length === 0 ? (
          <div className="mt-4 rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            <p>No products matched the selected client-side filters.</p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-3 font-medium text-zinc-900 underline dark:text-zinc-100"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            {paginatedProducts.map((product) => (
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
                      <span>
                        {product.category}
                        {product.subCategory ? ` / ${product.subCategory}` : ""}
                      </span>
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

        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-5 py-4 dark:border-zinc-800 dark:bg-zinc-900">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              &larr; Previous
            </button>

            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              Page {safePage} of {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Next &rarr;
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
