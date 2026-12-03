import Link from "next/link";

const routeLinks = [
  {
    group: "Store Routes — (store)",
    items: [
      { label: "Products Catalog", href: "/products", description: "Static route & search parameters" },
      {
        label: "Products Filtered",
        href: "/products?category=Electronics&subCategory=mobile",
        description: "ISR + Client-side filtering",
      },
      { label: "Product #7 Details", href: "/products/7", description: "SSG + ISR via MongoDB" },
      { label: "Admin Console", href: "/admin", description: "Server Actions & REST API CRUD" },
      { label: "Add Product", href: "/admin/products/new", description: "React Hook Form + Zod + Server Action" },
      { label: "Categories", href: "/categories", description: "Nested category root" },
      {
        label: "Electronics Category",
        href: "/categories/electronics",
        description: "Level 2 nested category",
      },
      {
        label: "Mobile Electronics",
        href: "/categories/electronics/mobile",
        description: "Level 3 nested category",
      },
      {
        label: "Shop Catch-All",
        href: "/shop/electronics/mobile/android",
        description: "Catch-all [...slug] segments",
      },
      {
        label: "Store Base (Optional Catch-All)",
        href: "/store",
        description: "Optional [[...slug]] without segments",
      },
      {
        label: "Store Nested (Optional Catch-All)",
        href: "/store/electronics/mobile",
        description: "Optional [[...slug]] with segments",
      },
    ],
  },
  {
    group: "Support & Account Routes — (support) & (account)",
    items: [
      { label: "About Us", href: "/about", description: "Static rendering" },
      { label: "Contact Us", href: "/contact", description: "Static route & programmatic navigation" },
      { label: "Terms & Conditions", href: "/terms", description: "Static legal route" },
      { label: "Account", href: "/account", description: "Dynamic rendering (headers/cookies)" },
      { label: "Dashboard (Redirects)", href: "/dashboard", description: "Server-side redirect to /login" },
      { label: "Login Page", href: "/login", description: "Redirect destination" },
    ],
  },
] as const;

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
        <section className="mb-10 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Next.js App Router
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Welcome to CommerceCom
          </h1>
          <p className="mt-3 max-w-2xl text-base text-zinc-600 dark:text-zinc-400">
            Explore our e-commerce storefront organized with Next.js App Router static,
            nested, dynamic, catch-all, optional catch-all routes, route groups,
            client-side navigation, and server-side redirects.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Browse Products
            </Link>
            <Link
              href="/categories"
              className="rounded-lg border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              Explore Categories
            </Link>
          </div>
        </section>

        <div className="space-y-8">
          {routeLinks.map((section) => (
            <section key={section.group}>
              <h2 className="mb-4 text-lg font-semibold text-zinc-800 dark:text-zinc-200">
                {section.group}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {section.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group rounded-xl border border-zinc-200 bg-white p-4 transition-all hover:border-zinc-400 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-zinc-900 group-hover:underline dark:text-zinc-50">
                        {item.label}
                      </span>
                      <span className="text-xs text-zinc-400">&rarr;</span>
                    </div>
                    <p className="mt-1 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                      {item.href}
                    </p>
                    <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">
                      {item.description}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
  );
}
