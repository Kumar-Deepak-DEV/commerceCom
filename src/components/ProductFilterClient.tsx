"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import WishlistButton from "@/components/store/WishlistButton";
import { useCartActions } from "@/hooks/useCartSync";
import type { PaginationInfo, Product } from "@/types/product";

interface ProductFilterClientProps {
  initialProducts: Product[];
  serverPagination: PaginationInfo;
  categoriesList: string[];
  initialCategory?: string;
  initialSubCategory?: string;
  initialBrand?: string;
  initialSearch?: string;
  initialSort?: string;
  initialMinPrice?: string;
  initialMaxPrice?: string;
}

/**
 * Client-side interactive filtering, sorting, quick cart add, and wishlist toggle
 * layered cleanly on top of server-filtered/paginated MongoDB products.
 */
export default function ProductFilterClient({
  initialProducts,
  serverPagination,
  categoriesList,
  initialCategory = "",
  initialSubCategory = "",
  initialBrand = "",
  initialSearch = "",
  initialSort = "",
  initialMinPrice = "",
  initialMaxPrice = "",
}: ProductFilterClientProps) {
  const router = useRouter();
  const { addItem } = useCartActions();

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [subCategory, setSubCategory] = useState(initialSubCategory);
  const [sort, setSort] = useState(initialSort);
  const [addedId, setAddedId] = useState<string | null>(null);

  const subCategories = useMemo(() => {
    const normalizedCat = category.trim().toLowerCase();
    const scoped = normalizedCat
      ? initialProducts.filter(
          (p) => (p.category || "").toLowerCase() === normalizedCat
        )
      : initialProducts;
    const unique = new Set(
      scoped.map((p) => p.subCategory).filter((val): val is string => Boolean(val))
    );
    return Array.from(unique).sort();
  }, [initialProducts, category]);

  const filteredProducts = useMemo(() => {
    const normalizedCat = category.trim().toLowerCase();
    const normalizedSub = subCategory.trim().toLowerCase();
    const normalizedSearch = search.trim().toLowerCase();

    let result = initialProducts.filter((product) => {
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
  }, [initialProducts, category, subCategory, search, sort]);

  const buildServerUrl = (targetPage: number, overrides?: Record<string, string>) => {
    const params = new URLSearchParams();
    const nextCat = overrides?.category ?? category;
    const nextSub = overrides?.subCategory ?? subCategory;
    const nextSearch = overrides?.search ?? search;
    const nextSort = overrides?.sort ?? sort;

    if (nextCat.trim()) params.set("category", nextCat.trim());
    if (nextSub.trim()) params.set("subCategory", nextSub.trim());
    if (initialBrand.trim()) params.set("brand", initialBrand.trim());
    if (initialMinPrice.trim()) params.set("minPrice", initialMinPrice.trim());
    if (initialMaxPrice.trim()) params.set("maxPrice", initialMaxPrice.trim());
    if (nextSearch.trim()) params.set("search", nextSearch.trim());
    if (nextSort.trim()) params.set("sort", nextSort.trim());
    if (targetPage > 1) params.set("page", String(targetPage));

    const qs = params.toString();
    return `/products${qs ? `?${qs}` : ""}`;
  };

  const handleServerSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(buildServerUrl(1));
  };

  const handleReset = () => {
    setSearch("");
    setCategory("");
    setSubCategory("");
    setSort("");
    router.push("/products");
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleServerSearchSubmit}
        className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">
            Filter &amp; Search Products
          </h2>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Search All Pages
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
              onChange={(e) => setSearch(e.target.value)}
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
                categoriesList.find(
                  (c) => c.toLowerCase() === category.trim().toLowerCase()
                ) ?? ""
              }
              onChange={(e) => {
                const next = e.target.value;
                setCategory(next);
                setSubCategory("");
                router.push(buildServerUrl(1, { category: next, subCategory: "" }));
              }}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
            >
              <option value="">All Categories</option>
              {categoriesList.map((cat) => (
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
              onChange={(e) => setSubCategory(e.target.value)}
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
                const next = e.target.value;
                setSort(next);
                router.push(buildServerUrl(1, { sort: next }));
              }}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
            >
              <option value="">Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>
      </form>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">
            Showing {filteredProducts.length} products on this page
          </h2>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Total matched in MongoDB: {serverPagination.total} &bull; Page{" "}
            {serverPagination.page} / {serverPagination.totalPages}
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="mt-4 rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            <p>No products matched your current filter selection.</p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-3 font-medium text-zinc-900 underline dark:text-zinc-100"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            {filteredProducts.map((product) => {
              const outOfStock = product.stock <= 0;
              const defaultVariant = product.variants[0]?.label || "Standard";

              return (
                <article
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-all hover:border-zinc-400 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
                >
                  <Link
                    href={`/products/${product.id}`}
                    className="block bg-zinc-100 p-4 dark:bg-zinc-950"
                  >
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      width={600}
                      height={400}
                      unoptimized
                      className="h-44 w-full rounded-lg object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                        <span>{product.brand}</span>
                        <span>
                          {product.category}
                          {product.subCategory ? ` / ${product.subCategory}` : ""}
                        </span>
                      </div>
                      <Link
                        href={`/products/${product.id}`}
                        className="mt-1 block text-lg font-semibold hover:underline"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-1.5 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
                        {product.description}
                      </p>
                    </div>

                    <div className="mt-4 space-y-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                          ${product.price}
                        </span>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">
                          ★ {product.rating.toFixed(1)} &bull;{" "}
                          {outOfStock ? "Out of stock" : `${product.stock} in stock`}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => {
                            addItem({
                              productId: product.id,
                              name: product.name,
                              price: product.price,
                              image: product.images[0],
                              variant: defaultVariant,
                              stock: product.stock,
                              quantity: 1,
                            });
                            setAddedId(product.id);
                          }}
                          className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                        >
                          {outOfStock
                            ? "Out of Stock"
                            : addedId === product.id
                              ? "Added ✓"
                              : "Add to Cart"}
                        </button>

                        <WishlistButton productId={product.id} compact />
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {serverPagination.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-5 py-4 dark:border-zinc-800 dark:bg-zinc-900">
            <Link
              href={buildServerUrl(Math.max(1, serverPagination.page - 1))}
              aria-disabled={!serverPagination.hasPrevPage}
              className={`rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 transition-colors dark:border-zinc-700 dark:text-zinc-100 ${
                serverPagination.hasPrevPage
                  ? "hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  : "pointer-events-none opacity-40"
              }`}
            >
              &larr; Previous
            </Link>

            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              Page {serverPagination.page} of {serverPagination.totalPages}
            </span>

            <Link
              href={buildServerUrl(
                Math.min(serverPagination.totalPages, serverPagination.page + 1)
              )}
              aria-disabled={!serverPagination.hasNextPage}
              className={`rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors dark:bg-zinc-100 dark:text-zinc-900 ${
                serverPagination.hasNextPage
                  ? "hover:bg-zinc-700 dark:hover:bg-zinc-300"
                  : "pointer-events-none opacity-40"
              }`}
            >
              Next &rarr;
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
