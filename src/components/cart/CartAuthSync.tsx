"use client";

import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useRef } from "react";
import { type CartItem, useCartStore } from "@/lib/stores/cart.store";

/**
 * Synchronizes the Zustand localStorage cart with MongoDB on login and clears
 * the local cart cache when a user signs out.
 */
export default function CartAuthSync() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, status, update } = useSession();
  const prevPathnameRef = useRef<string>(pathname);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const syncedOwnerId = useCartStore((s) => s.syncedOwnerId);
  const setItems = useCartStore((s) => s.setItems);
  const setSyncedOwnerId = useCartStore((s) => s.setSyncedOwnerId);
  const clearCart = useCartStore((s) => s.clearCart);
  const syncingRef = useRef<string | null>(null);

  useEffect(() => {
    const prev = prevPathnameRef.current;
    prevPathnameRef.current = pathname;
    if (
      (prev === "/login" || prev === "/register") &&
      pathname !== "/login" &&
      pathname !== "/register"
    ) {
      void update();
    }
  }, [pathname, update]);

  useEffect(() => {
    if (!hasHydrated || status === "loading") return;

    const userId = session?.user?.id ?? null;

    if (status === "authenticated" && userId) {
      if (syncingRef.current === userId) return;

      // Guest -> Logged in (or user switched): merge local items into MongoDB cart
      if (syncedOwnerId !== userId) {
        syncingRef.current = userId;
        const localItems = useCartStore.getState().items;

        void fetch("/api/cart", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "merge",
            items: localItems.map((item) => ({
              productId: item.productId,
              variant: item.variant,
              quantity: item.quantity,
            })),
          }),
        })
          .then(async (res) => {
            if (!res.ok) return;
            const data = (await res.json()) as { items?: CartItem[] };
            if (Array.isArray(data.items)) {
              setItems(data.items);
              setSyncedOwnerId(userId);
              router.refresh();
            }
          })
          .finally(() => {
            syncingRef.current = null;
          });
      } else {
        // Already synced for this user: pull authoritative DB cart
        syncingRef.current = userId;
        void fetch("/api/cart", { cache: "no-store" })
          .then(async (res) => {
            if (!res.ok) return;
            const data = (await res.json()) as { items?: CartItem[] };
            if (Array.isArray(data.items)) {
              setItems(data.items);
            }
          })
          .finally(() => {
            syncingRef.current = null;
          });
      }
      return;
    }

    if (status === "unauthenticated" && syncedOwnerId !== null) {
      // User logged out: clear local cache while DB cart remains preserved
      clearCart();
      setSyncedOwnerId(null);
    }
  }, [
    hasHydrated,
    status,
    session?.user?.id,
    syncedOwnerId,
    setItems,
    setSyncedOwnerId,
    clearCart,
    router,
  ]);

  return null;
}
