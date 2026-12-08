import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteProductButton from "@/components/admin/DeleteProductButton";
import EditProductForm from "@/components/admin/EditProductForm";
import { getProductById } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

interface EditAdminProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditAdminProductPage({
  params,
}: EditAdminProductPageProps) {
  const { id } = await params;
  const product = await getProductById(id, { includeInactive: true });

  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
            Admin &bull; /admin/products/[id]/edit
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            Edit: {product.name}
          </h1>
          <p className="mt-1 text-xs font-mono text-slate-500">
            MongoDB ID: {product.id}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/products/${product.id}`}
            className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
          >
            View Product
          </Link>
          <Link
            href="/admin/products"
            className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
          >
            &larr; Products
          </Link>
        </div>
      </div>

      <EditProductForm product={product} />

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50/60 p-6 dark:border-red-900/60 dark:bg-red-950/20">
        <div>
          <h2 className="text-base font-semibold text-red-900 dark:text-red-300">
            Danger Zone
          </h2>
          <p className="mt-1 text-xs text-red-700 dark:text-red-400">
            Deletes the product (or archives with isActive=false if referenced by
            existing orders) and revalidates storefront listings.
          </p>
        </div>
        <DeleteProductButton
          productId={product.id}
          productName={product.name}
          redirectAfterDelete
        />
      </section>
    </div>
  );
}
