"use client";

import Link from "next/link";
import { useState } from "react";
import type { Product, ProductsApiResponse } from "@/types/product";

interface AdminApiConsoleProps {
  initialProducts: Product[];
}

/**
 * Interactive Route Handler client console in /admin demonstrating
 * GET /api/products, POST /api/products, PATCH /api/products/[id], and DELETE /api/products/[id].
 */
export default function AdminApiConsole({
  initialProducts,
}: AdminApiConsoleProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [loadingList, setLoadingList] = useState(false);
  const [mutatingId, setMutatingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [quickName, setQuickName] = useState("");
  const [quickPrice, setQuickPrice] = useState("29.99");
  const [quickStock, setQuickStock] = useState("15");
  const [quickCategory, setQuickCategory] = useState("Electronics");

  const refreshFromApi = async (categoryValue: string = categoryFilter) => {
    setLoadingList(true);
    setStatusMessage(null);
    try {
      const params = new URLSearchParams({ limit: "24" });
      if (categoryValue.trim()) {
        params.set("category", categoryValue.trim());
      }
      const response = await fetch(`/api/products?${params.toString()}`, {
        cache: "no-store",
      });
      const data = (await response.json()) as ProductsApiResponse & {
        error?: string;
      };

      if (!response.ok) {
        setStatusMessage({
          type: "error",
          text: data.error || `Failed to load products (HTTP ${response.status}).`,
        });
        return;
      }

      setProducts(data.products);
      setStatusMessage({
        type: "success",
        text: `Fetched ${data.products.length} products via GET /api/products.`,
      });
    } catch {
      setStatusMessage({
        type: "error",
        text: "Network error while calling GET /api/products.",
      });
    } finally {
      setLoadingList(false);
    }
  };

  const handleApiCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (creating) return;

    setCreating(true);
    setStatusMessage(null);

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: quickName.trim(),
          price: Number(quickPrice),
          stock: Number(quickStock),
          category: quickCategory.trim() || "General",
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        const firstFieldError = payload.fieldErrors
          ? (Object.values(payload.fieldErrors).flat()[0] as string | undefined)
          : undefined;
        setStatusMessage({
          type: "error",
          text: firstFieldError || payload.error || `POST failed (HTTP ${response.status}).`,
        });
        return;
      }

      setQuickName("");
      setProducts((prev) => [payload as Product, ...prev]);
      setStatusMessage({
        type: "success",
        text: `Created "${(payload as Product).name}" via POST /api/products (HTTP 201).`,
      });
    } catch {
      setStatusMessage({
        type: "error",
        text: "Network error while calling POST /api/products.",
      });
    } finally {
      setCreating(false);
    }
  };

  const handleApiPatchPrice = async (product: Product) => {
    setMutatingId(product.id);
    setStatusMessage(null);

    try {
      const nextPrice = Number((product.price + 5).toFixed(2));
      const response = await fetch(`/api/products/${encodeURIComponent(product.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ price: nextPrice }),
      });

      const payload = await response.json();
      if (!response.ok) {
        setStatusMessage({
          type: "error",
          text: payload.error || `PATCH failed (HTTP ${response.status}).`,
        });
        return;
      }

      const updated = payload as Product;
      setProducts((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setStatusMessage({
        type: "success",
        text: `Updated "${updated.name}" price to $${updated.price} via PATCH /api/products/${updated.id}.`,
      });
    } catch {
      setStatusMessage({
        type: "error",
        text: "Network error while calling PATCH /api/products/[id].",
      });
    } finally {
      setMutatingId(null);
    }
  };

  const handleApiDelete = async (product: Product) => {
    setMutatingId(product.id);
    setStatusMessage(null);

    try {
      const response = await fetch(`/api/products/${encodeURIComponent(product.id)}`, {
        method: "DELETE",
      });

      if (response.status === 204) {
        setProducts((prev) => prev.filter((item) => item.id !== product.id));
        setStatusMessage({
          type: "success",
          text: `Deleted "${product.name}" via DELETE /api/products/${product.id} (HTTP 204).`,
        });
        return;
      }

      const payload = await response.json().catch(() => ({}));
      setStatusMessage({
        type: "error",
        text: payload.error || `DELETE failed (HTTP ${response.status}).`,
      });
    } catch {
      setStatusMessage({
        type: "error",
        text: "Network error while calling DELETE /api/products/[id].",
      });
    } finally {
      setMutatingId(null);
    }
  };

  return (
    <section className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            REST API Route Handler Console
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Connected to <code className="font-mono">/api/products</code> and{" "}
            <code className="font-mono">/api/products/[id]</code> (GET, POST, PATCH, DELETE).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            placeholder="Filter category (e.g. Electronics)"
            aria-label="Filter API products by category"
            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
          <button
            type="button"
            disabled={loadingList}
            onClick={() => refreshFromApi(categoryFilter)}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {loadingList ? "Loading..." : "Fetch GET /api/products"}
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          role={statusMessage.type === "error" ? "alert" : "status"}
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
            statusMessage.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      <form
        onSubmit={handleApiCreate}
        className="grid gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 sm:grid-cols-5 dark:border-zinc-800 dark:bg-zinc-950"
      >
        <div className="sm:col-span-2">
          <label
            htmlFor="api-quick-name"
            className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Quick Create Name (POST)
          </label>
          <input
            id="api-quick-name"
            type="text"
            required
            value={quickName}
            onChange={(e) => setQuickName(e.target.value)}
            placeholder="e.g. Mechanical Keypad"
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
        <div>
          <label
            htmlFor="api-quick-price"
            className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Price
          </label>
          <input
            id="api-quick-price"
            type="number"
            step="0.01"
            min="0"
            required
            value={quickPrice}
            onChange={(e) => setQuickPrice(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
        <div>
          <label
            htmlFor="api-quick-stock"
            className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Stock
          </label>
          <input
            id="api-quick-stock"
            type="number"
            step="1"
            min="0"
            required
            value={quickStock}
            onChange={(e) => setQuickStock(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
        <div className="flex items-end gap-2">
          <input
            type="text"
            aria-label="Category"
            value={quickCategory}
            onChange={(e) => setQuickCategory(e.target.value)}
            className="w-24 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
          <button
            type="submit"
            disabled={creating}
            className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            {creating ? "Posting..." : "POST"}
          </button>
        </div>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              <th className="py-2 pr-3 font-medium">Product</th>
              <th className="py-2 pr-3 font-medium">Category</th>
              <th className="py-2 pr-3 font-medium">Price</th>
              <th className="py-2 pr-3 font-medium">Stock</th>
              <th className="py-2 font-medium text-right">API Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {products.slice(0, 12).map((product) => {
              const isRowBusy = mutatingId === product.id;
              return (
                <tr key={product.id}>
                  <td className="py-2.5 pr-3 font-medium text-zinc-900 dark:text-zinc-100">
                    <Link href={`/products/${product.id}`} className="hover:underline">
                      {product.name}
                    </Link>
                  </td>
                  <td className="py-2.5 pr-3 text-zinc-600 dark:text-zinc-400">
                    {product.category}
                  </td>
                  <td className="py-2.5 pr-3 font-mono">${product.price}</td>
                  <td className="py-2.5 pr-3 font-mono">{product.stock}</td>
                  <td className="py-2.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isRowBusy}
                        onClick={() => handleApiPatchPrice(product)}
                        className="rounded border border-zinc-300 px-2 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        PATCH +$5
                      </button>
                      <button
                        type="button"
                        disabled={isRowBusy}
                        onClick={() => handleApiDelete(product)}
                        className="rounded border border-red-300 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
                      >
                        DELETE
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
