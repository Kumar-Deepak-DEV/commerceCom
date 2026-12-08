import Link from "next/link";
import AddProductForm from "@/components/admin/AddProductForm";

export const dynamic = "force-dynamic";

export default function NewAdminProductPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
            Admin &bull; /admin/products/new
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Add New Product</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Create a new product in MongoDB using React Hook Form, Zod validation, and
            a Server Action.
          </p>
        </div>

        <Link
          href="/admin/products"
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          &larr; Back to Products
        </Link>
      </div>

      <AddProductForm />
    </div>
  );
}
