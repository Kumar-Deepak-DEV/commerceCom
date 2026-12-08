"use client";

import { useWishlistStore } from "@/lib/stores/wishlist.store";

interface WishlistButtonProps {
  productId: string;
  compact?: boolean;
}

/**
 * Client-side wishlist toggle button backed by the persisted Zustand wishlist store.
 */
export default function WishlistButton({
  productId,
  compact = false,
}: WishlistButtonProps) {
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const productIds = useWishlistStore((s) => s.productIds);
  const toggleItem = useWishlistStore((s) => s.toggleItem);

  const wishlisted = hasHydrated && productIds.includes(productId);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleItem(productId);
      }}
      aria-pressed={wishlisted}
      aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border font-medium transition-colors ${
        compact ? "px-2.5 py-1.5 text-xs" : "px-4 py-2.5 text-sm"
      } ${
        wishlisted
          ? "border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
          : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
      }`}
    >
      <span aria-hidden="true">{wishlisted ? "♥" : "♡"}</span>
      <span>{compact ? (wishlisted ? "Saved" : "Save") : wishlisted ? "Saved in Wishlist" : "Add to Wishlist"}</span>
    </button>
  );
}
