"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  type ProductActionState,
  updateProductAction,
} from "@/app/admin/actions";
import type { Product } from "@/types/product";

interface EditProductFormProps {
  product: Product;
}

function SaveProductSubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
    >
      {pending ? "Saving Changes..." : "Save Changes"}
    </button>
  );
}

/**
 * Edit Product form using Server Action binding (.bind(null, product.id)),
 * useActionState for structured feedback, and useFormStatus for pending protection.
 */
export default function EditProductForm({ product }: EditProductFormProps) {
  const initialState: ProductActionState = {
    success: false,
    message: "",
    values: {
      name: product.name,
      description: product.description,
      price: String(product.price),
      category: product.category,
      stock: String(product.stock),
      imageUrl: product.images[0] ?? "/images/smartphone.svg",
    },
  };

  const boundUpdateAction = updateProductAction.bind(null, product.id);
  const [state, formAction, isPending] = useActionState(
    boundUpdateAction,
    initialState
  );

  const values = state.values ?? initialState.values!;
  const fieldKeySuffix = state.message || "initial";

  const nameError = state.fieldErrors?.name?.[0];
  const descriptionError = state.fieldErrors?.description?.[0];
  const priceError = state.fieldErrors?.price?.[0];
  const categoryError = state.fieldErrors?.category?.[0];
  const stockError = state.fieldErrors?.stock?.[0];
  const imageUrlError = state.fieldErrors?.imageUrl?.[0];

  return (
    <form
      action={formAction}
      className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Edit Product #{product.id}
        </h2>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Submitted values are validated on the server before updating MongoDB.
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
          {state.message}
        </div>
      )}

      {isPending && (
        <p role="status" className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Updating product record in MongoDB...
        </p>
      )}

      <div key={fieldKeySuffix} className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="edit-product-name"
            className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Product Name <span className="text-red-600">*</span>
          </label>
          <input
            id="edit-product-name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={120}
            defaultValue={values.name}
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? "edit-name-error" : undefined}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
          />
          {nameError && (
            <p
              id="edit-name-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {nameError}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="edit-product-description"
            className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Description
          </label>
          <textarea
            id="edit-product-description"
            name="description"
            rows={3}
            maxLength={2000}
            defaultValue={values.description}
            aria-invalid={Boolean(descriptionError)}
            aria-describedby={
              descriptionError ? "edit-description-error" : undefined
            }
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
          />
          {descriptionError && (
            <p
              id="edit-description-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {descriptionError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="edit-product-price"
            className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Price (USD) <span className="text-red-600">*</span>
          </label>
          <input
            id="edit-product-price"
            name="price"
            type="number"
            step="0.01"
            min="0"
            required
            defaultValue={values.price}
            aria-invalid={Boolean(priceError)}
            aria-describedby={priceError ? "edit-price-error" : undefined}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
          />
          {priceError && (
            <p
              id="edit-price-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {priceError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="edit-product-stock"
            className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Stock Quantity <span className="text-red-600">*</span>
          </label>
          <input
            id="edit-product-stock"
            name="stock"
            type="number"
            step="1"
            min="0"
            required
            defaultValue={values.stock}
            aria-invalid={Boolean(stockError)}
            aria-describedby={stockError ? "edit-stock-error" : undefined}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
          />
          {stockError && (
            <p
              id="edit-stock-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {stockError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="edit-product-category"
            className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Category <span className="text-red-600">*</span>
          </label>
          <input
            id="edit-product-category"
            name="category"
            type="text"
            required
            maxLength={80}
            defaultValue={values.category}
            aria-invalid={Boolean(categoryError)}
            aria-describedby={categoryError ? "edit-category-error" : undefined}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
          />
          {categoryError && (
            <p
              id="edit-category-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {categoryError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="edit-product-imageUrl"
            className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Image URL
          </label>
          <input
            id="edit-product-imageUrl"
            name="imageUrl"
            type="text"
            defaultValue={values.imageUrl}
            aria-invalid={Boolean(imageUrlError)}
            aria-describedby={imageUrlError ? "edit-imageUrl-error" : undefined}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
          />
          {imageUrlError && (
            <p
              id="edit-imageUrl-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {imageUrlError}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <Link
          href="/admin"
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          Back to Admin
        </Link>

        <SaveProductSubmitButton />
      </div>
    </form>
  );
}
