"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCartActions } from "@/hooks/useCartSync";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import type { Product, ProductsApiResponse } from "@/types/product";

/**
 * Client wishlist view reading productIds from Zustand and fetching live product records from GET /api/products.
 */
export default function WishlistPageClient() {
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const productIds = useWishlistStore((s) => s.productIds);
  const removeItem = useWishlistStore((s) => s.removeItem);
  const clearWishlist = useWishlistStore((s) => s.clearWishlist);
  const { addItem } = useCartActions();

  const [fetchedKey, setFetchedKey] = useState<string>("");
  const [products, setProducts] = useState<Product[]>([]);

  const idsKey = productIds.join(",");

  useEffect(() => {
    if (!hasHydrated || productIds.length === 0) return;

    let active = true;

    fetch(`/api/products?ids=${encodeURIComponent(idsKey)}&limit=100`, {
      cache: "no-store",
    })
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as ProductsApiResponse;
        if (active) {
          setProducts(data.products ?? []);
          setFetchedKey(idsKey);
        }
      })
      .catch(() => {
        if (active) setFetchedKey(idsKey);
      });

    return () => {
      active = false;
    };
  }, [hasHydrated, idsKey, productIds.length]);

  const loading = hasHydrated && productIds.length > 0 && fetchedKey !== idsKey;
  const visibleProducts = productIds.length === 0 ? [] : products;

  if (!hasHydrated || loading) {
    return (
      <div className="space-y-4 animate-pulse rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="h-6 w-48 rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-24 rounded-xl bg-zinc-100 dark:bg-zinc-950" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            Saved Items &bull; /wishlist
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Your Wishlist ({visibleProducts.length})
          </h1>
        </div>

        {visibleProducts.length > 0 && (
          <button
            type="button"
            onClick={clearWishlist}
            className="rounded-lg border border-zinc-300 px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Clear Wishlist
          </button>
        )}
      </div>

      {visibleProducts.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            You haven&apos;t saved any products to your wishlist yet.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-lg bg-zinc-900 px-5 py-2 text-sm font-semibold text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {visibleProducts.map((product) => {
            const outOfStock = product.stock <= 0;
            const defaultVariant = product.variants[0]?.label || "Standard";

            return (
              <article
                key={product.id}
                className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
              >
                <Link
                  href={`/products/${product.id}`}
                  className="block bg-zinc-100 p-3 dark:bg-zinc-950"
                >
                  <Image
                    src={product.images[0]}
                    alt={product.name}
                    width={400}
                    height={300}
                    unoptimized
                    className="h-40 w-full rounded-lg object-cover"
                  />
                </Link>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <Link
                      href={`/products/${product.id}`}
                      className="font-semibold hover:underline"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-1 text-xs text-zinc-500">
                      ${product.price} &bull;{" "}
                      {outOfStock ? "Out of stock" : `${product.stock} in stock`}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => {
                        addItem({
                          productId: product.id,
                          name: product.name,
                          price: product.price,
                          image: product.images[0],
                          variant: defaultVariant,
                          stock: product.stock,
                          quantity: 1,
                        });
                      }}
                      className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-700 disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900"
                    >
                      {outOfStock ? "Out of Stock" : "Move to Cart"}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(product.id)}
                      className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
