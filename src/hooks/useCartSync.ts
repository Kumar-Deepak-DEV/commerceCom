"use client";

import { useSession } from "next-auth/react";
import { useCallback } from "react";
import { type CartItem, useCartStore } from "@/lib/stores/cart.store";

async function persistCartToServer(items: CartItem[]): Promise<void> {
  try {
    const response = await fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "replace",
        items: items.map((item) => ({
          productId: item.productId,
          variant: item.variant,
          quantity: item.quantity,
        })),
      }),
    });

    if (response.ok) {
      const data = (await response.json()) as { items?: CartItem[] };
      if (Array.isArray(data.items)) {
        useCartStore.getState().setItems(data.items);
      }
    }
  } catch {
    // Keep local Zustand state if offline; next login/sync reconciles with DB.
  }
}

/**
 * Provides cart mutation actions that update Zustand immediately and persist to MongoDB
 * whenever a user is authenticated.
 */
export function useCartActions() {
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  const syncAfterMutation = useCallback(() => {
    if (!isAuthenticated) return;
    const latest = useCartStore.getState().items;
    void persistCartToServer(latest);
  }, [isAuthenticated]);

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity"> & { quantity?: number }) => {
      useCartStore.getState().addItem(item);
      syncAfterMutation();
    },
    [syncAfterMutation]
  );

  const removeItem = useCallback(
    (productId: string, variant: string) => {
      useCartStore.getState().removeItem(productId, variant);
      syncAfterMutation();
    },
    [syncAfterMutation]
  );

  const increaseQuantity = useCallback(
    (productId: string, variant: string) => {
      useCartStore.getState().increaseQuantity(productId, variant);
      syncAfterMutation();
    },
    [syncAfterMutation]
  );

  const decreaseQuantity = useCallback(
    (productId: string, variant: string) => {
      useCartStore.getState().decreaseQuantity(productId, variant);
      syncAfterMutation();
    },
    [syncAfterMutation]
  );

  const clearCart = useCallback(() => {
    useCartStore.getState().clearCart();
    syncAfterMutation();
  }, [syncAfterMutation]);

  return {
    addItem,
    removeItem,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  };
}
