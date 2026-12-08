import { z } from "zod";

export const cartItemInputSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
  variant: z.string().trim().min(1, "Variant is required").max(120),
  quantity: z.number().int().min(1).max(99),
});

export const cartSyncSchema = z.object({
  mode: z.enum(["merge", "replace"]).optional().default("replace"),
  items: z.array(cartItemInputSchema).max(100),
});

export type CartItemInput = z.infer<typeof cartItemInputSchema>;
export type CartSyncInput = z.infer<typeof cartSyncSchema>;
