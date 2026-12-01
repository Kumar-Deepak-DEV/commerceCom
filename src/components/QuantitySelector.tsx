"use client";

import { useState } from "react";

interface QuantitySelectorProps {
  maxStock: number;
}

/**
 * Interactive Client Component for adjusting product quantity (minimum 1).
 */
export default function QuantitySelector({ maxStock }: QuantitySelectorProps) {
  const [quantity, setQuantity] = useState(1);
  const effectiveMax = maxStock > 0 ? maxStock : 1;

  const decrease = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const increase = () => {
    setQuantity((prev) => Math.min(effectiveMax, prev + 1));
  };

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
        Quantity
      </p>
      <div className="inline-flex items-center rounded-lg border border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-950">
        <button
          type="button"
          onClick={decrease}
          disabled={quantity <= 1}
          aria-label="Decrease quantity"
          className="px-3.5 py-2 text-base font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          &minus;
        </button>
        <span
          aria-live="polite"
          className="min-w-[2.75rem] text-center font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100"
        >
          {quantity}
        </span>
        <button
          type="button"
          onClick={increase}
          disabled={quantity >= effectiveMax}
          aria-label="Increase quantity"
          className="px-3.5 py-2 text-base font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          +
        </button>
      </div>
    </div>
  );
}
