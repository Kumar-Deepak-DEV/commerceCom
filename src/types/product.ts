export interface ProductVariant {
  id: string;
  label: string;
  color: string;
  priceDelta: number;
  stock: number;
}

export interface Product {
  id: string;
  slug?: string;
  name: string;
  description: string;
  price: number;
  brand: string;
  category: string;
  subCategory?: string;
  rating: number;
  reviewCount?: number;
  images: string[];
  stock: number;
  variants: ProductVariant[];
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ProductsApiResponse {
  products: Product[];
  pagination: PaginationInfo;
}
