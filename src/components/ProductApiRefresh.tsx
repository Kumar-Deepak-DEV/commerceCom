"use client";

import { useState } from "react";
import type { Product } from "@/types/product";

interface ProductApiRefreshProps {
  productId: string;
  initialPrice: number;
  initialStock: number;
}

/**
 * Client-side live status checker connected to GET /api/products/[id].
 */
export default function ProductApiRefresh({
  productId,
  initialPrice,
  initialStock,
}: ProductApiRefreshProps) {
  const [livePrice, setLivePrice] = useState(initialPrice);
  const [liveStock, setLiveStock] = useState(initialStock);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRefresh = async () => {
    setLoading(true);
    setError(null);
    setStatus(null);

    try {
      const response = await fetch(`/api/products/${encodeURIComponent(productId)}`, {
        cache: "no-store",
      });
      const payload = (await response.json()) as Partial<Product> & {
        error?: string;
      };

      if (!response.ok) {
        setError(payload.error || `Failed to fetch product (HTTP ${response.status}).`);
        return;
      }

      if (typeof payload.price === "number") setLivePrice(payload.price);
      if (typeof payload.stock === "number") setLiveStock(payload.stock);
      setStatus(`Synced live from GET /api/products/${productId}`);
    } catch {
      setError("Network error while checking live product availability.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-zinc-600 dark:text-zinc-400">
          Live API check:{" "}
          <strong className="font-mono text-zinc-900 dark:text-zinc-100">
            ${livePrice}
          </strong>{" "}
          &bull;{" "}
          <strong className="font-mono text-zinc-900 dark:text-zinc-100">
            {liveStock}
          </strong>{" "}
          in stock
        </span>
        <button
          type="button"
          disabled={loading}
          onClick={handleRefresh}
          className="rounded-md border border-zinc-300 bg-white px-2.5 py-1 font-medium text-zinc-800 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          {loading ? "Syncing..." : "Check via /api/products/[id]"}
        </button>
      </div>
      {status && (
        <p role="status" className="mt-1.5 text-emerald-700 dark:text-emerald-400">
          {status}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-1.5 text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
