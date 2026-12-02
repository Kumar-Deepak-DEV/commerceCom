import type { Product, ProductsApiResponse } from "@/types/product";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://127.0.0.1:4000";

export interface ProductQueryParams {
  category?: string;
  subCategory?: string;
  search?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

/**
 * Capture a server-side timestamp outside React render bodies.
 */
export function getServerTimestamp(): number {
  return Date.now();
}

/**
 * Fetch paginated and filtered products from the Express API with time-based ISR.
 */
export async function fetchProducts(
  params: ProductQueryParams = {},
  revalidateSeconds: number = 60
): Promise<ProductsApiResponse> {
  const query = new URLSearchParams();

  if (params.category) query.set("category", params.category);
  if (params.subCategory) query.set("subCategory", params.subCategory);
  if (params.search) query.set("search", params.search);
  if (params.sort) query.set("sort", params.sort);
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));

  const queryString = query.toString();
  const url = `${API_BASE_URL}/products${queryString ? `?${queryString}` : ""}`;

  const response = await fetch(url, {
    next: { revalidate: revalidateSeconds },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch products (HTTP ${response.status})`);
  }

  return response.json();
}

/**
 * Fetch a single product by ID or slug from the Express API with time-based ISR.
 * Returns null when the product does not exist (404).
 */
export async function fetchProductById(
  id: string,
  revalidateSeconds: number = 60
): Promise<Product | null> {
  const response = await fetch(
    `${API_BASE_URL}/products/${encodeURIComponent(id)}`,
    {
      next: { revalidate: revalidateSeconds },
    }
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch product "${id}" (HTTP ${response.status})`);
  }

  return response.json();
}
