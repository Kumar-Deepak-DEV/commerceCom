import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import type { CartItemInput } from "@/lib/validations/cart.schema";
import CartModel from "@/models/Cart";
import ProductModel, { type IProductVariant } from "@/models/Product";

export interface SyncedCartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  stock: number;
  quantity: number;
}

interface ProductSnapshotDoc {
  _id: mongoose.Types.ObjectId;
  name: string;
  price: number;
  images?: string[];
  stock: number;
  isActive?: boolean;
  variants?: IProductVariant[];
}

function resolveUnitPriceAndStock(
  product: ProductSnapshotDoc,
  variantLabel: string
): { unitPrice: number; availableStock: number } {
  const matchedVariant = product.variants?.find((v) => v.label === variantLabel);
  if (matchedVariant) {
    return {
      unitPrice: Math.max(0, Number(product.price) + (Number(matchedVariant.priceDelta) || 0)),
      availableStock: Math.min(Number(product.stock) || 0, Math.max(0, Number(matchedVariant.stock) || Number(product.stock) || 0)),
    };
  }

  return {
    unitPrice: Math.max(0, Number(product.price) || 0),
    availableStock: Math.max(0, Number(product.stock) || 0),
  };
}

async function normalizeAndValidateItems(
  rawItems: CartItemInput[]
): Promise<{
  dbItems: { product: mongoose.Types.ObjectId; variant: string; quantity: number }[];
  clientItems: SyncedCartItem[];
}> {
  const validIds = Array.from(
    new Set(
      rawItems
        .map((item) => item.productId.trim())
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
    )
  );

  if (validIds.length === 0) {
    return { dbItems: [], clientItems: [] };
  }

  const products = await ProductModel.find({
    _id: { $in: validIds },
    isActive: { $ne: false },
  }).lean<ProductSnapshotDoc[]>();

  const productMap = new Map<string, ProductSnapshotDoc>(
    products.map((doc) => [String(doc._id), doc])
  );

  const mergedMap = new Map<string, SyncedCartItem>();

  for (const raw of rawItems) {
    const product = productMap.get(raw.productId.trim());
    if (!product) continue;

    const variant = raw.variant.trim() || "Standard";
    const { unitPrice, availableStock } = resolveUnitPriceAndStock(product, variant);
    if (availableStock <= 0) continue;

    const key = `${String(product._id)}::${variant}`;
    const existing = mergedMap.get(key);
    const desiredQty = (existing?.quantity ?? 0) + Math.max(1, Math.floor(raw.quantity));
    const clampedQty = Math.min(desiredQty, availableStock);

    mergedMap.set(key, {
      productId: String(product._id),
      name: product.name,
      price: unitPrice,
      image: product.images?.[0] || "/images/smartphone.svg",
      variant,
      stock: availableStock,
      quantity: clampedQty,
    });
  }

  const clientItems = Array.from(mergedMap.values());
  const dbItems = clientItems.map((item) => ({
    product: new mongoose.Types.ObjectId(item.productId),
    variant: item.variant,
    quantity: item.quantity,
  }));

  return { dbItems, clientItems };
}

/**
 * Retrieve the authenticated user's cart from MongoDB, validated against live product stock.
 */
export async function getCartForUser(userId: string): Promise<SyncedCartItem[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return [];

  await connectToDatabase();
  const cart = await CartModel.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    return [];
  }

  const rawItems: CartItemInput[] = cart.items.map((item) => ({
    productId: String(item.product),
    variant: item.variant || "Standard",
    quantity: item.quantity,
  }));

  const { dbItems, clientItems } = await normalizeAndValidateItems(rawItems);

  // Keep DB cart tidy if inactive/out-of-stock products were dropped
  if (dbItems.length !== cart.items.length) {
    await CartModel.updateOne({ _id: cart._id }, { $set: { items: dbItems } });
  }

  return clientItems;
}

/**
 * Merge guest localStorage items with the user's saved DB cart (on login).
 */
export async function mergeAndSaveCart(
  userId: string,
  guestItems: CartItemInput[]
): Promise<SyncedCartItem[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new Error("Invalid user ID");
  }

  await connectToDatabase();
  const existingCart = await CartModel.findOne({ user: userId }).lean();

  const existingInputs: CartItemInput[] = (existingCart?.items ?? []).map((item) => ({
    productId: String(item.product),
    variant: item.variant || "Standard",
    quantity: item.quantity,
  }));

  const combined = [...existingInputs, ...guestItems];
  const { dbItems, clientItems } = await normalizeAndValidateItems(combined);

  await CartModel.findOneAndUpdate(
    { user: userId },
    { $set: { items: dbItems } },
    { upsert: true, new: true }
  );

  return clientItems;
}

/**
 * Replace the user's saved DB cart with the current validated items.
 */
export async function replaceUserCart(
  userId: string,
  items: CartItemInput[]
): Promise<SyncedCartItem[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new Error("Invalid user ID");
  }

  await connectToDatabase();
  const { dbItems, clientItems } = await normalizeAndValidateItems(items);

  await CartModel.findOneAndUpdate(
    { user: userId },
    { $set: { items: dbItems } },
    { upsert: true, new: true }
  );

  return clientItems;
}

/**
 * Clear the user's cart in MongoDB.
 */
export async function clearUserCart(userId: string): Promise<void> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return;
  await connectToDatabase();
  await CartModel.findOneAndUpdate(
    { user: userId },
    { $set: { items: [] } },
    { upsert: true }
  );
}
