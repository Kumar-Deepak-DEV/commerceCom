import Link from "next/link";
import AddProductForm from "@/components/admin/AddProductForm";
import PlaceholderAuthBanner from "@/components/admin/PlaceholderAuthBanner";
import { getPlaceholderRole } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function NewAdminProductPage() {
  const role = await getPlaceholderRole();
  const isAdmin = role === "admin";

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Admin &bull; /admin/products/new
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Add New Product</h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Create a new product in MongoDB using React Hook Form, Zod validation, and
            a Server Action.
          </p>
        </div>

        <Link
          href="/admin"
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          &larr; Back to Admin
        </Link>
      </div>

      <PlaceholderAuthBanner role={role} />

      {!isAdmin ? (
        <section
          role="alert"
          className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200"
        >
          <h2 className="text-base font-semibold">Admin Authorization Required</h2>
          <p className="mt-1">
            Only authenticated Admin users can access the Add Product form. Click{" "}
            <strong>Use Admin Role</strong> above to continue.
          </p>
        </section>
      ) : (
        <AddProductForm />
      )}
    </div>
  );
}
