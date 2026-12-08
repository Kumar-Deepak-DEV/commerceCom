"use server";

import { requireActionUser } from "@/lib/auth-helpers";
import {
  mergeAndSaveCart,
  replaceUserCart,
  type SyncedCartItem,
} from "@/lib/services/cart.service";
import { cartSyncSchema, type CartItemInput } from "@/lib/validations/cart.schema";

export async function syncCartAction(
  items: CartItemInput[],
  mode: "merge" | "replace" = "replace"
): Promise<{ ok: boolean; items?: SyncedCartItem[]; error?: string }> {
  const auth = await requireActionUser();
  if (!auth.ok || !auth.user) {
    return { ok: false, error: auth.message };
  }

  const parsed = cartSyncSchema.safeParse({ mode, items });
  if (!parsed.success) {
    return { ok: false, error: "Invalid cart items." };
  }

  try {
    const synced =
      parsed.data.mode === "merge"
        ? await mergeAndSaveCart(auth.user.id, parsed.data.items)
        : await replaceUserCart(auth.user.id, parsed.data.items);

    return { ok: true, items: synced };
  } catch (error) {
    console.error("syncCartAction failed:", error);
    return { ok: false, error: "Unable to sync cart right now." };
  }
}
