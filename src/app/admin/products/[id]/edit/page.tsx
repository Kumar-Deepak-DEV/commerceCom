import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteProductButton from "@/components/admin/DeleteProductButton";
import EditProductForm from "@/components/admin/EditProductForm";
import PlaceholderAuthBanner from "@/components/admin/PlaceholderAuthBanner";
import { getPlaceholderRole } from "@/lib/auth/admin";
import { getProductById } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

interface EditAdminProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditAdminProductPage({
  params,
}: EditAdminProductPageProps) {
  const [{ id }, role] = await Promise.all([params, getPlaceholderRole()]);
  const isAdmin = role === "admin";

  const product = await getProductById(id);
  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Admin &bull; /admin/products/[id]/edit
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Edit: {product.name}
          </h1>
          <p className="mt-1 text-xs font-mono text-zinc-500 dark:text-zinc-400">
            MongoDB ID: {product.id}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/products/${product.id}`}
            className="rounded-lg border border-zinc-300 px-3.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            View Product
          </Link>
          <Link
            href="/admin"
            className="rounded-lg border border-zinc-300 px-3.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            &larr; Admin
          </Link>
        </div>
      </div>

      <PlaceholderAuthBanner role={role} />

      {!isAdmin ? (
        <section
          role="alert"
          className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200"
        >
          <h2 className="text-base font-semibold">Admin Authorization Required</h2>
          <p className="mt-1">
            Only authenticated Admin users can edit or delete products. Click{" "}
            <strong>Use Admin Role</strong> above to continue.
          </p>
        </section>
      ) : (
        <>
          <EditProductForm product={product} />

          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50/60 p-6 dark:border-red-900/60 dark:bg-red-950/20">
            <div>
              <h2 className="text-base font-semibold text-red-900 dark:text-red-300">
                Danger Zone
              </h2>
              <p className="mt-1 text-xs text-red-700 dark:text-red-400">
                Permanently remove this product from MongoDB and revalidate storefront
                listings.
              </p>
            </div>
            <DeleteProductButton
              productId={product.id}
              productName={product.name}
              redirectAfterDelete
            />
          </section>
        </>
      )}
    </div>
  );
}
