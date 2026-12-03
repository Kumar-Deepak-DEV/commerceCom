import {
  getCachedProductById,
  getCachedProducts,
  type ProductQueryParams,
} from "@/lib/services/product.service";
import type { Product, ProductsApiResponse } from "@/types/product";

export type { ProductQueryParams };

/**
 * Capture a server-side timestamp outside React render bodies.
 */
export function getServerTimestamp(): number {
  return Date.now();
}

/**
 * Fetch paginated and filtered products from MongoDB with cached ISR (60s + 'products' tag).
 */
export async function fetchProducts(
  params: ProductQueryParams = {}
): Promise<ProductsApiResponse> {
  return getCachedProducts(params);
}

/**
 * Fetch a single product by ID, slug, or legacy numeric ID from MongoDB with cached ISR.
 * Returns null when the product does not exist.
 */
export async function fetchProductById(
  id: string
): Promise<Product | null> {
  return getCachedProductById(id);
}
