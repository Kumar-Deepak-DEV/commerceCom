import Image from "next/image";
import Link from "next/link";
import AdminApiConsole from "@/components/admin/AdminApiConsole";
import DeleteProductButton from "@/components/admin/DeleteProductButton";
import { getCatalogFacets, listProducts } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string;
    name?: string;
    id?: string;
    search?: string;
    category?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  const search = params.search?.trim() || "";
  const category = params.category?.trim() || "";
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  const [catalog, facets] = await Promise.all([
    listProducts({
      search: search || undefined,
      category: category || undefined,
      page,
      limit: 15,
      includeInactive: true,
    }),
    getCatalogFacets(),
  ]);

  const buildUrl = (targetPage: number) => {
    const qs = new URLSearchParams();
    if (search) qs.set("search", search);
    if (category) qs.set("category", category);
    if (targetPage > 1) qs.set("page", String(targetPage));
    const q = qs.toString();
    return `/admin/products${q ? `?${q}` : ""}`;
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Manage Products</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Showing {catalog.products.length} of {catalog.pagination.total} products
            in MongoDB.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          + Add Product
        </Link>
      </div>

      {params.status === "updated" && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          Updated product{params.name ? ` "${params.name}"` : ""} successfully in
          MongoDB.{" "}
          {params.id && (
            <Link href={`/products/${params.id}`} className="font-medium underline">
              View on storefront &rarr;
            </Link>
          )}
        </div>
      )}

      {(params.status === "deleted" || params.status === "archived") && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          {params.status === "archived"
            ? "Product archived (isActive=false) because it appears in existing order history."
            : "Product deleted from MongoDB and storefront caches were revalidated."}
        </div>
      )}

      <form
        method="GET"
        action="/admin/products"
        className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950"
      >
        <input
          type="search"
          name="search"
          defaultValue={search}
          placeholder="Search by product name, brand, description..."
          className="min-w-[220px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
        <select
          name="category"
          defaultValue={category}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          <option value="">All Categories</option>
          {facets.categories.map((cat) => (
            <option key={cat.name} value={cat.name}>
              {cat.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          Filter
        </button>
        {(search || category) && (
          <Link
            href="/admin/products"
            className="text-xs text-slate-500 underline hover:text-slate-800"
          >
            Reset
          </Link>
        )}
      </form>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Stock</th>
              <th className="px-4 py-3 font-medium">Rating</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {catalog.products.map((product) => (
              <tr key={product.id}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      width={40}
                      height={40}
                      unoptimized
                      className="h-10 w-10 rounded-lg object-cover"
                    />
                    <div>
                      <Link
                        href={`/products/${product.id}`}
                        className="font-semibold text-slate-900 hover:underline dark:text-slate-100"
                      >
                        {product.name}
                      </Link>
                      <p className="text-[11px] text-slate-500">{product.brand}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                  {product.category}
                </td>
                <td className="px-4 py-3 font-mono font-semibold">${product.price}</td>
                <td className="px-4 py-3 font-mono">{product.stock}</td>
                <td className="px-4 py-3 font-mono">
                  ★ {product.rating.toFixed(1)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      product.isActive !== false
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {product.isActive !== false ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900"
                    >
                      Edit
                    </Link>
                    <DeleteProductButton
                      productId={product.id}
                      productName={product.name}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {catalog.pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs">
          <Link
            href={buildUrl(Math.max(1, page - 1))}
            className={`rounded-lg border border-slate-300 px-3 py-1.5 ${
              page <= 1 ? "pointer-events-none opacity-40" : "hover:bg-slate-100"
            }`}
          >
            &larr; Previous
          </Link>
          <span>
            Page {catalog.pagination.page} of {catalog.pagination.totalPages}
          </span>
          <Link
            href={buildUrl(Math.min(catalog.pagination.totalPages, page + 1))}
            className={`rounded-lg border border-slate-300 px-3 py-1.5 ${
              page >= catalog.pagination.totalPages
                ? "pointer-events-none opacity-40"
                : "hover:bg-slate-100"
            }`}
          >
            Next &rarr;
          </Link>
        </div>
      )}

      <AdminApiConsole initialProducts={catalog.products} />
    </div>
  );
}
