export interface ProductVariant {
  id: string;
  label: string;
  color: string;
  priceDelta: number;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  brand: string;
  category: string;
  rating: number;
  images: string[];
  stock: number;
  variants: ProductVariant[];
}
