import Link from "next/link";
import AdminApiConsole from "@/components/admin/AdminApiConsole";
import DeleteProductButton from "@/components/admin/DeleteProductButton";
import PlaceholderAuthBanner from "@/components/admin/PlaceholderAuthBanner";
import { getPlaceholderRole } from "@/lib/auth/admin";
import { listProducts } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

interface AdminPageProps {
  searchParams: Promise<{
    status?: string;
    name?: string;
    id?: string;
  }>;
}

export default async function AdminProductsPage({ searchParams }: AdminPageProps) {
  const [role, resolvedSearchParams] = await Promise.all([
    getPlaceholderRole(),
    searchParams,
  ]);

  const status = resolvedSearchParams.status;
  const updatedName = resolvedSearchParams.name;
  const updatedId = resolvedSearchParams.id;

  const isAdmin = role === "admin";
  const catalog = isAdmin ? await listProducts({ limit: 24 }) : null;

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-6 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Admin Product Management &bull; /admin
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Product Catalog Admin
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Create, edit, and delete products stored in MongoDB using Next.js Server
            Actions and App Router Route Handlers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/products"
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            View Storefront
          </Link>
          {isAdmin && (
            <Link
              href="/admin/products/new"
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              + Add Product
            </Link>
          )}
        </div>
      </div>

      <PlaceholderAuthBanner role={role} />

      {status === "updated" && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          Updated product{updatedName ? ` "${updatedName}"` : ""} successfully in
          MongoDB.{" "}
          {updatedId && (
            <Link href={`/products/${updatedId}`} className="font-medium underline">
              View updated product &rarr;
            </Link>
          )}
        </div>
      )}

      {status === "deleted" && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          Product deleted successfully from MongoDB and product caches were revalidated.
        </div>
      )}

      {!isAdmin ? (
        <section
          role="alert"
          className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200"
        >
          <h2 className="text-base font-semibold">Admin Authorization Required</h2>
          <p className="mt-1">
            {role === "customer"
              ? "You are currently signed in with the Customer role (403 Forbidden). Switch to the Admin role above to create, edit, or delete products."
              : "You are currently signed out (401 Unauthorized). Select 'Use Admin Role' above to manage products."}
          </p>
        </section>
      ) : (
        <>
          <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-4 dark:border-zinc-800">
              <div>
                <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                  Server Action Product Management
                </h2>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Showing {catalog?.products.length ?? 0} most recent products of{" "}
                  {catalog?.pagination.total ?? 0} total in MongoDB.
                </p>
              </div>
              <Link
                href="/admin/products/new"
                className="text-xs font-semibold text-zinc-900 underline hover:no-underline dark:text-zinc-100"
              >
                Open Add Product Form (React Hook Form) &rarr;
              </Link>
            </div>

            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {catalog?.products.map((product) => (
                <div
                  key={product.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/products/${product.id}`}
                        className="font-semibold text-zinc-900 hover:underline dark:text-zinc-100"
                      >
                        {product.name}
                      </Link>
                      <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                        {product.category}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-zinc-500 dark:text-zinc-400">
                      ID: {product.id} &bull; ${product.price} &bull; {product.stock} in
                      stock
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/products/${product.id}`}
                      className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                      View
                    </Link>
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                    >
                      Edit
                    </Link>
                    <DeleteProductButton
                      productId={product.id}
                      productName={product.name}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {catalog && <AdminApiConsole initialProducts={catalog.products} />}
        </>
      )}
    </div>
  );
}
