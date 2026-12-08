"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCartActions } from "@/hooks/useCartSync";
import { useCartStore } from "@/lib/stores/cart.store";

/**
 * Public Cart page rendered on the client from Zustand persisted state (and synced with DB for logged-in users).
 */
export default function CartPage() {
  const router = useRouter();
  const { status } = useSession();
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const {
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
  } = useCartActions();

  if (!hasHydrated) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-12">
        <div className="animate-pulse space-y-4 rounded-2xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="h-7 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-24 rounded-xl bg-zinc-100 dark:bg-zinc-950" />
        </div>
      </div>
    );
  }

  const subtotal = Number(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
  );
  const shippingFee = subtotal === 0 || subtotal >= 100 ? 0 : 10;
  const total = Number((subtotal + shippingFee).toFixed(2));
  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleProceedToCheckout = () => {
    if (status === "authenticated") {
      router.push("/checkout");
    } else {
      router.push("/login?callbackUrl=%2Fcheckout");
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Shopping Cart &bull; Client-Side Zustand Store
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Your Cart ({totalUnits} {totalUnits === 1 ? "item" : "items"})
          </h1>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="rounded-lg border border-red-300 px-3.5 py-2 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-10 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-lg font-semibold">Your cart is empty</h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Explore our catalog and add items to your cart. Guest carts are saved
            locally and merge automatically when you sign in.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-block rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => {
              const itemSubtotal = Number((item.price * item.quantity).toFixed(2));
              return (
                <article
                  key={`${item.productId}::${item.variant}`}
                  className="flex flex-wrap items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <Link
                    href={`/products/${item.productId}`}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-950"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      width={120}
                      height={120}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.productId}`}
                      className="font-semibold text-zinc-900 hover:underline dark:text-zinc-100"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      Variant: {item.variant}
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      ${item.price} each
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="inline-flex items-center rounded-lg border border-zinc-300 dark:border-zinc-700">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.name}`}
                        disabled={item.quantity <= 1}
                        onClick={() => decreaseQuantity(item.productId, item.variant)}
                        className="px-2.5 py-1 text-sm font-medium disabled:opacity-40"
                      >
                        &minus;
                      </button>
                      <span className="min-w-[2rem] text-center font-mono text-xs font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.name}`}
                        disabled={item.quantity >= Math.max(1, item.stock)}
                        onClick={() => increaseQuantity(item.productId, item.variant)}
                        className="px-2.5 py-1 text-sm font-medium disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>

                    <div className="w-20 text-right">
                      <p className="font-mono text-sm font-bold">${itemSubtotal}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.productId, item.variant)}
                      className="rounded-lg border border-zinc-300 px-2.5 py-1 text-xs text-red-600 hover:bg-red-50 dark:border-zinc-700 dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      Remove
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="h-fit space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-lg font-semibold">Order Summary</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-zinc-600 dark:text-zinc-400">Subtotal</dt>
                <dd className="font-mono font-medium">${subtotal}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-600 dark:text-zinc-400">
                  Shipping {subtotal >= 100 ? "(Free over $100)" : ""}
                </dt>
                <dd className="font-mono font-medium">${shippingFee}</dd>
              </div>
              <div className="flex justify-between border-t border-zinc-200 pt-3 text-base font-bold dark:border-zinc-800">
                <dt>Total</dt>
                <dd className="font-mono">${total}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={handleProceedToCheckout}
              className="w-full rounded-lg bg-zinc-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              {status === "authenticated"
                ? "Proceed to Checkout"
                : "Sign In to Checkout"}
            </button>

            <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
              Payment method: Cash on Delivery (COD)
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
