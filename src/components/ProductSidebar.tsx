"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { CatalogFacets } from "@/lib/services/product.service";

interface ProductSidebarProps {
  facets: CatalogFacets;
}

const PRICE_RANGES = [
  { label: "Under $50", href: "/products?maxPrice=50" },
  { label: "$50 – $150", href: "/products?minPrice=50&maxPrice=150" },
  { label: "$150 & Above", href: "/products?minPrice=150" },
] as const;

/**
 * Products section sidebar with categories, subcategories, brands, and price filters.
 */
export default function ProductSidebar({ facets }: ProductSidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category") ?? "";
  const activeBrand = searchParams.get("brand") ?? "";

  const topCategories = facets.categories.slice(0, 8);
  const topBrands = facets.brands.slice(0, 8);

  return (
    <aside
      aria-label="Product filters and navigation"
      className="w-full shrink-0 space-y-6 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm md:w-64 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div>
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Catalog Filters
          </p>
          <Link
            href="/products"
            className="text-xs text-zinc-500 underline hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Reset
          </Link>
        </div>

        <ul className="mt-2 space-y-1">
          <li>
            <Link
              href="/products"
              className={`block rounded-lg px-3 py-1.5 text-sm transition-colors ${
                pathname === "/products" && !activeCategory && !activeBrand
                  ? "bg-zinc-900 font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
              }`}
            >
              All Products
            </Link>
          </li>
          <li>
            <Link
              href="/products?sort=rating"
              className="block rounded-lg px-3 py-1.5 text-sm text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
            >
              Top Rated
            </Link>
          </li>
          <li>
            <Link
              href="/products?sort=price-asc"
              className="block rounded-lg px-3 py-1.5 text-sm text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
            >
              Price: Low to High
            </Link>
          </li>
        </ul>
      </div>

      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-800 dark:text-zinc-200">
          Categories
        </h2>
        <ul className="mt-2 space-y-1">
          {topCategories.map((cat) => {
            const isSelected =
              activeCategory.toLowerCase() === cat.name.toLowerCase();
            return (
              <li key={cat.name}>
                <Link
                  href={`/products?category=${encodeURIComponent(cat.name)}`}
                  className={`flex items-center justify-between rounded-lg px-3 py-1.5 text-sm transition-colors ${
                    isSelected
                      ? "bg-zinc-900 font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                      : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
                  }`}
                >
                  <span>{cat.name}</span>
                  <span className="font-mono text-xs opacity-60">{cat.count}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-800 dark:text-zinc-200">
          Subcategories (Electronics)
        </h2>
        <ul className="mt-2 space-y-1">
          {["mobile", "laptops", "chargers", "tablets"].map((sub) => (
            <li key={sub}>
              <Link
                href={`/products?category=Electronics&subCategory=${encodeURIComponent(sub)}`}
                className="block rounded-lg px-3 py-1.5 text-sm capitalize text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
              >
                {sub}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-800 dark:text-zinc-200">
          Price Range
        </h2>
        <ul className="mt-2 space-y-1">
          {PRICE_RANGES.map((range) => (
            <li key={range.href}>
              <Link
                href={range.href}
                className="block rounded-lg px-3 py-1.5 text-sm text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
              >
                {range.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-800 dark:text-zinc-200">
          Brands
        </h2>
        <ul className="mt-2 space-y-1">
          {topBrands.map((brand) => {
            const isSelected = activeBrand.toLowerCase() === brand.toLowerCase();
            return (
              <li key={brand}>
                <Link
                  href={`/products?brand=${encodeURIComponent(brand)}`}
                  className={`block rounded-lg px-3 py-1.5 text-sm transition-colors ${
                    isSelected
                      ? "bg-zinc-900 font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                      : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
                  }`}
                >
                  {brand}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}
