"use client";

import { useState } from "react";
import type { ProductVariant } from "@/types/product";

interface VariantSelectorProps {
  variants: ProductVariant[];
  basePrice: number;
}

/**
 * Interactive Client Component for viewing and selecting a product variant.
 */
export default function VariantSelector({
  variants,
  basePrice,
}: VariantSelectorProps) {
  const [selectedId, setSelectedId] = useState<string>(variants[0]?.id ?? "");

  if (variants.length === 0) {
    return null;
  }

  const selectedVariant =
    variants.find((variant) => variant.id === selectedId) ?? variants[0];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Select Variant
        </p>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          {variants.length} options
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {variants.map((variant) => {
          const isSelected = variant.id === selectedVariant.id;
          return (
            <button
              key={variant.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedId(variant.id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
                isSelected
                  ? "border-zinc-900 bg-zinc-900 font-medium text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                  : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
              }`}
            >
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-full border border-black/20"
                style={{ backgroundColor: variant.color }}
              />
              <span>{variant.label}</span>
            </button>
          );
        })}
      </div>

      <p className="rounded-lg bg-zinc-50 px-3 py-2 text-xs text-zinc-600 dark:bg-zinc-950 dark:text-zinc-400">
        Selected:{" "}
        <span className="font-semibold text-zinc-900 dark:text-zinc-100">
          {selectedVariant.label}
        </span>{" "}
        &bull; ${basePrice + selectedVariant.priceDelta} &bull;{" "}
        {selectedVariant.stock} in stock
      </p>
    </div>
  );
}
