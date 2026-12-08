"use client";

import Link from "next/link";
import { useState } from "react";
import WishlistButton from "@/components/store/WishlistButton";
import { useCartActions } from "@/hooks/useCartSync";
import type { ProductVariant } from "@/types/product";

interface ProductPurchasePanelProps {
  productId: string;
  productName: string;
  basePrice: number;
  image: string;
  totalStock: number;
  variants: ProductVariant[];
}

/**
 * Interactive Client Component for selecting a variant, choosing quantity,
 * adding the item to the Zustand/MongoDB cart, and toggling wishlist status.
 */
export default function ProductPurchasePanel({
  productId,
  productName,
  basePrice,
  image,
  totalStock,
  variants,
}: ProductPurchasePanelProps) {
  const { addItem } = useCartActions();
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    variants[0]?.id ?? ""
  );
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);

  const selectedVariant =
    variants.find((v) => v.id === selectedVariantId) ?? variants[0] ?? null;

  const activePrice = selectedVariant
    ? Math.max(0, basePrice + selectedVariant.priceDelta)
    : basePrice;
  const activeStock = selectedVariant
    ? Math.min(totalStock, Math.max(0, selectedVariant.stock || totalStock))
    : Math.max(0, totalStock);
  const variantLabel = selectedVariant?.label || "Standard";

  const isOutOfStock = activeStock <= 0;
  const clampedQuantity = Math.min(Math.max(1, quantity), Math.max(1, activeStock));

  const handleAddToCart = () => {
    if (isOutOfStock) return;

    addItem({
      productId,
      name: productName,
      price: activePrice,
      image,
      variant: variantLabel,
      stock: activeStock,
      quantity: clampedQuantity,
    });

    setFeedback(
      `Added ${clampedQuantity} × "${productName}" (${variantLabel}) to your cart.`
    );
  };

  return (
    <div className="space-y-5">
      {variants.length > 0 && (
        <div className="space-y-2.5 border-t border-zinc-200 pt-4 dark:border-zinc-800">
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
              const isSelected = variant.id === selectedVariant?.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    setSelectedVariantId(variant.id);
                    setQuantity(1);
                    setFeedback(null);
                  }}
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

          {selectedVariant && (
            <p className="rounded-lg bg-zinc-50 px-3 py-2 text-xs text-zinc-600 dark:bg-zinc-950 dark:text-zinc-400">
              Selected:{" "}
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                {selectedVariant.label}
              </span>{" "}
              &bull; ${activePrice} &bull; {activeStock} in stock
            </p>
          )}
        </div>
      )}

      <div className="space-y-2">
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Quantity
        </p>
        <div className="inline-flex items-center rounded-lg border border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-950">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={isOutOfStock || clampedQuantity <= 1}
            aria-label="Decrease quantity"
            className="px-3.5 py-2 text-base font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            &minus;
          </button>
          <span
            aria-live="polite"
            className="min-w-[2.75rem] text-center font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100"
          >
            {isOutOfStock ? 0 : clampedQuantity}
          </span>
          <button
            type="button"
            onClick={() =>
              setQuantity((q) => Math.min(Math.max(1, activeStock), q + 1))
            }
            disabled={isOutOfStock || clampedQuantity >= activeStock}
            aria-label="Increase quantity"
            className="px-3.5 py-2 text-base font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            +
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className="rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {isOutOfStock ? "Out of Stock" : `Add to Cart — $${activePrice}`}
        </button>

        <WishlistButton productId={productId} />
      </div>

      {feedback && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          <span>{feedback}</span>
          <Link href="/cart" className="underline hover:no-underline">
            View Cart &rarr;
          </Link>
        </div>
      )}
    </div>
  );
}
