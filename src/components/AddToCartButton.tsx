"use client";

import { useState } from "react";

interface AddToCartButtonProps {
  productId: string;
  productName: string;
  price: number;
  stock: number;
}

/**
 * Interactive Client Component demonstrating an Add to Cart click boundary.
 */
export default function AddToCartButton({
  productId,
  productName,
  price,
  stock,
}: AddToCartButtonProps) {
  const [clickCount, setClickCount] = useState(0);

  const handleAddToCart = () => {
    setClickCount((prev) => prev + 1);
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={stock <= 0}
        className="w-full rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        {stock > 0 ? `Add to Cart — $${price}` : "Out of Stock"}
      </button>

      {clickCount > 0 && (
        <p
          role="status"
          className="text-xs font-medium text-emerald-700 dark:text-emerald-400"
        >
          Added &ldquo;{productName}&rdquo; (ID: {productId}) &times; {clickCount}
        </p>
      )}
    </div>
  );
}
