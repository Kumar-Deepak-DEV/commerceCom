"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  stock: number;
  quantity: number;
}

interface CartStoreState {
  items: CartItem[];
  syncedOwnerId: string | null;
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setSyncedOwnerId: (userId: string | null) => void;
  setItems: (items: CartItem[]) => void;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  removeItem: (productId: string, variant: string) => void;
  increaseQuantity: (productId: string, variant: string) => void;
  decreaseQuantity: (productId: string, variant: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartStoreState>()(
  persist(
    (set) => ({
      items: [],
      syncedOwnerId: null,
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      setSyncedOwnerId: (userId) => set({ syncedOwnerId: userId }),
      setItems: (items) => set({ items }),
      addItem: (incoming) =>
        set((state) => {
          const maxStock = Math.max(0, incoming.stock);
          if (maxStock <= 0) return state;

          const addQty = Math.max(1, incoming.quantity ?? 1);
          const existingIndex = state.items.findIndex(
            (item) =>
              item.productId === incoming.productId &&
              item.variant === incoming.variant
          );

          if (existingIndex >= 0) {
            const updated = [...state.items];
            const existing = updated[existingIndex];
            const effectiveStock = Math.max(1, Math.min(maxStock, existing.stock || maxStock));
            updated[existingIndex] = {
              ...existing,
              price: incoming.price,
              stock: maxStock,
              quantity: Math.min(effectiveStock, existing.quantity + addQty),
            };
            return { items: updated };
          }

          return {
            items: [
              ...state.items,
              {
                productId: incoming.productId,
                name: incoming.name,
                price: incoming.price,
                image: incoming.image,
                variant: incoming.variant,
                stock: maxStock,
                quantity: Math.min(maxStock, addQty),
              },
            ],
          };
        }),
      removeItem: (productId, variant) =>
        set((state) => ({
          items: state.items.filter(
            (item) => !(item.productId === productId && item.variant === variant)
          ),
        })),
      increaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((item) => {
            if (item.productId !== productId || item.variant !== variant) {
              return item;
            }
            const maxAllowed = Math.max(1, item.stock);
            return {
              ...item,
              quantity: Math.min(maxAllowed, item.quantity + 1),
            };
          }),
        })),
      decreaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((item) => {
            if (item.productId !== productId || item.variant !== variant) {
              return item;
            }
            return {
              ...item,
              quantity: Math.max(1, item.quantity - 1),
            };
          }),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "commercecom-cart",
      partialize: (state) => ({
        items: state.items,
        syncedOwnerId: state.syncedOwnerId,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
