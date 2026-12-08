"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { startTransition, useActionState, useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  createProductAction,
  type ProductActionState,
} from "@/actions/product.actions";
import {
  productFormSchema,
  type ProductFormValues,
} from "@/lib/validations/product.schema";

const initialActionState: ProductActionState = {
  success: false,
  message: "",
};

const CATEGORY_SUGGESTIONS = [
  "Electronics",
  "Kitchen",
  "Fitness",
  "Home",
  "Audio",
  "Office",
  "Accessories",
  "General",
] as const;

/**
 * Add Product form built with React Hook Form + Zod client validation
 * and connected to the createProductAction Server Action via useActionState.
 */
export default function AddProductForm() {
  const [state, formAction, isPending] = useActionState(
    createProductAction,
    initialActionState
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    mode: "onTouched",
    defaultValues: {
      name: state.values?.name ?? "",
      description: state.values?.description ?? "",
      price: state.values?.price ? Number(state.values.price) : 0,
      category: state.values?.category ?? "Electronics",
      stock: state.values?.stock ? Number(state.values.stock) : 10,
      imageUrl: state.values?.imageUrl ?? "/images/smartphone.svg",
    },
  });

  useEffect(() => {
    if (state.success) {
      reset({
        name: "",
        description: "",
        price: 0,
        category: "Electronics",
        stock: 10,
        imageUrl: "/images/smartphone.svg",
      });
    }
  }, [state.success, state.createdProductId, reset]);

  const onValidSubmit = (data: ProductFormValues) => {
    if (isPending) return;

    const formData = new FormData();
    formData.set("name", data.name);
    formData.set("description", data.description);
    formData.set("price", String(data.price));
    formData.set("category", data.category);
    formData.set("stock", String(data.stock));
    formData.set("imageUrl", data.imageUrl);

    startTransition(() => {
      formAction(formData);
    });
  };

  const busy = isPending || isSubmitting;

  const getFieldError = (field: keyof ProductFormValues): string | undefined => {
    return errors[field]?.message ?? state.fieldErrors?.[field]?.[0];
  };

  const nameError = getFieldError("name");
  const descriptionError = getFieldError("description");
  const priceError = getFieldError("price");
  const categoryError = getFieldError("category");
  const stockError = getFieldError("stock");
  const imageUrlError = getFieldError("imageUrl");

  return (
    <form
      onSubmit={handleSubmit(onValidSubmit)}
      noValidate
      className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Product Details
        </h2>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Fields marked with <span className="text-red-600">*</span> are required.
          Validated on both client (React Hook Form + Zod) and server (Server Action).
        </p>
      </div>

      {state.message && (
        <div
          role={state.success ? "status" : "alert"}
          aria-live="polite"
          className={`rounded-xl border px-4 py-3 text-sm ${
            state.success
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          }`}
        >
          <p className="font-medium">{state.message}</p>
          {state.success && state.createdProductId && (
            <div className="mt-2 flex flex-wrap gap-3 text-xs font-medium">
              <Link
                href={`/products/${state.createdProductId}`}
                className="underline hover:no-underline"
              >
                View Product Page &rarr;
              </Link>
              <Link href="/products" className="underline hover:no-underline">
                View in Catalog &rarr;
              </Link>
              <Link href="/admin/products" className="underline hover:no-underline">
                Manage Products &rarr;
              </Link>
            </div>
          )}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="product-name"
            className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Product Name <span className="text-red-600">*</span>
          </label>
          <input
            id="product-name"
            type="text"
            required
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? "product-name-error" : undefined}
            placeholder="e.g. Studio Wireless Headphones"
            {...register("name")}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
          />
          {nameError && (
            <p
              id="product-name-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {nameError}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="product-description"
            className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Description
          </label>
          <textarea
            id="product-description"
            rows={3}
            aria-invalid={Boolean(descriptionError)}
            aria-describedby={
              descriptionError ? "product-description-error" : undefined
            }
            placeholder="Describe key features, materials, and specifications..."
            {...register("description")}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
          />
          {descriptionError && (
            <p
              id="product-description-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {descriptionError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="product-price"
            className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Price (USD) <span className="text-red-600">*</span>
          </label>
          <input
            id="product-price"
            type="number"
            step="0.01"
            min="0"
            required
            aria-invalid={Boolean(priceError)}
            aria-describedby={priceError ? "product-price-error" : undefined}
            {...register("price", { valueAsNumber: true })}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
          />
          {priceError && (
            <p
              id="product-price-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {priceError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="product-stock"
            className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Stock Quantity <span className="text-red-600">*</span>
          </label>
          <input
            id="product-stock"
            type="number"
            step="1"
            min="0"
            required
            aria-invalid={Boolean(stockError)}
            aria-describedby={stockError ? "product-stock-error" : undefined}
            {...register("stock", { valueAsNumber: true })}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
          />
          {stockError && (
            <p
              id="product-stock-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {stockError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="product-category"
            className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Category <span className="text-red-600">*</span>
          </label>
          <input
            id="product-category"
            type="text"
            list="category-suggestions"
            required
            aria-invalid={Boolean(categoryError)}
            aria-describedby={categoryError ? "product-category-error" : undefined}
            placeholder="e.g. Electronics"
            {...register("category")}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
          />
          <datalist id="category-suggestions">
            {CATEGORY_SUGGESTIONS.map((cat) => (
              <option key={cat} value={cat} />
            ))}
          </datalist>
          {categoryError && (
            <p
              id="product-category-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {categoryError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="product-imageUrl"
            className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Image URL
          </label>
          <input
            id="product-imageUrl"
            type="text"
            aria-invalid={Boolean(imageUrlError)}
            aria-describedby={
              imageUrlError ? "product-imageUrl-error" : "product-imageUrl-hint"
            }
            placeholder="/images/smartphone.svg or https://..."
            {...register("imageUrl")}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
          />
          <p
            id="product-imageUrl-hint"
            className="mt-1 text-xs text-zinc-500 dark:text-zinc-400"
          >
            Optional. Defaults to /images/smartphone.svg when left blank.
          </p>
          {imageUrlError && (
            <p
              id="product-imageUrl-error"
              role="alert"
              className="mt-1 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {imageUrlError}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <Link
          href="/admin/products"
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {busy ? "Creating Product..." : "Create Product"}
        </button>
      </div>
    </form>
  );
}
