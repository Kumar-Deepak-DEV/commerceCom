"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const sidebarSections = [
  {
    title: "Products",
    items: [
      { label: "All Products", href: "/products" },
      { label: "Product #7 (HDMI)", href: "/products/7" },
      { label: "Product #124 (Mobile)", href: "/products/124" },
      { label: "Product #101", href: "/products/101" },
      { label: "Missing Product (404)", href: "/products/999999" },
    ],
  },
  {
    title: "Categories",
    items: [
      { label: "All Categories", href: "/categories" },
      { label: "Electronics", href: "/products?category=Electronics" },
      { label: "Kitchen", href: "/products?category=Kitchen" },
    ],
  },
  {
    title: "Subcategories",
    items: [
      {
        label: "Electronics / Mobile",
        href: "/products?category=Electronics&subCategory=mobile",
      },
      {
        label: "Electronics / Laptops",
        href: "/products?category=Electronics&subCategory=laptops",
      },
      {
        label: "Electronics / Chargers",
        href: "/products?category=Electronics&subCategory=chargers",
      },
    ],
  },
  {
    title: "Brands",
    items: [
      { label: "Anker", href: "/products?search=anker" },
      { label: "Spigen", href: "/products?search=spigen" },
      { label: "Apple", href: "/products?search=apple" },
    ],
  },
  {
    title: "Quick Filters",
    items: [
      { label: "Price: Low to High", href: "/products?sort=price-asc" },
      { label: "Top Rated", href: "/products?sort=rating" },
      { label: "Page 2", href: "/products?page=2" },
    ],
  },
] as const;

/**
 * Product section sidebar isolated as a Client Component for active route highlighting.
 */
export default function ProductSidebar() {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Product navigation"
      className="w-full shrink-0 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm md:w-64 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        Products Menu
      </p>

      <div className="mt-4 space-y-6">
        {sidebarSections.map((section) => (
          <div key={section.title}>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-800 dark:text-zinc-200">
              {section.title}
            </h2>
            <ul className="mt-2 space-y-1">
              {section.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      className={`block rounded-lg px-3 py-1.5 text-sm transition-colors ${
                        isActive
                          ? "bg-zinc-900 font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                          : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </aside>
  );
}
