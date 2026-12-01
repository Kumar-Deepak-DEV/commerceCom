import type { Product } from "@/types/product";

export const products: Product[] = [
  {
    id: "101",
    name: "Apex Phone 15",
    description:
      "Flagship 6.3-inch OLED smartphone featuring an all-day battery, triple-lens camera array, and aerospace aluminum frame.",
    price: 799,
    brand: "Apple",
    category: "Electronics / Mobile",
    rating: 4.8,
    images: ["/images/smartphone.svg", "/images/smartwatch.svg"],
    stock: 24,
    variants: [
      { id: "101-128-blk", label: "128 GB — Midnight Black", color: "#18181b", priceDelta: 0, stock: 12 },
      { id: "101-256-slv", label: "256 GB — Titanium Silver", color: "#a1a1aa", priceDelta: 100, stock: 8 },
      { id: "101-512-blu", label: "512 GB — Deep Blue", color: "#1e3a8a", priceDelta: 250, stock: 4 },
    ],
  },
  {
    id: "202",
    name: "Pulse Watch Series 4",
    description:
      "Lightweight fitness and health smartwatch with always-on sapphire display, GPS tracking, and 7-day battery life.",
    price: 299,
    brand: "Samsung",
    category: "Electronics / Wearables",
    rating: 4.6,
    images: ["/images/smartwatch.svg", "/images/smartphone.svg"],
    stock: 18,
    variants: [
      { id: "202-40-blk", label: "40 mm — Matte Graphite", color: "#27272a", priceDelta: 0, stock: 10 },
      { id: "202-44-snd", label: "44 mm — Warm Sand", color: "#d6d3d1", priceDelta: 30, stock: 8 },
    ],
  },
  {
    id: "wireless-headphones",
    name: "Studio ANC Wireless Headphones",
    description:
      "Over-ear active noise-cancelling headphones engineered with 40mm dynamic drivers and plush memory-foam ear cushions.",
    price: 249,
    brand: "Sony",
    category: "Electronics / Audio",
    rating: 4.9,
    images: ["/images/headphones.svg", "/images/laptop.svg"],
    stock: 31,
    variants: [
      { id: "wh-obs", label: "Obsidian Black", color: "#18181b", priceDelta: 0, stock: 19 },
      { id: "wh-plm", label: "Warm Platinum", color: "#d4d4d8", priceDelta: 0, stock: 7 },
      { id: "wh-sag", label: "Forest Sage", color: "#3f6212", priceDelta: 15, stock: 5 },
    ],
  },
  {
    id: "laptop-pro",
    name: "AeroBook Pro 14 Laptop",
    description:
      "Ultra-thin 14-inch developer workstation powered by a 12-core processor, 16 GB unified memory, and 1 TB NVMe SSD.",
    price: 1499,
    brand: "Apple",
    category: "Electronics / Computers",
    rating: 4.9,
    images: ["/images/laptop.svg", "/images/headphones.svg"],
    stock: 9,
    variants: [
      { id: "lp-16-512", label: "16 GB RAM / 512 GB SSD — Space Gray", color: "#3f3f46", priceDelta: 0, stock: 5 },
      { id: "lp-32-1tb", label: "32 GB RAM / 1 TB SSD — Silver", color: "#e4e4e7", priceDelta: 300, stock: 4 },
    ],
  },
  {
    id: "mobile-pro-x",
    name: "Galaxy Mobile Pro X",
    description:
      "Pro-grade Android smartphone built for mobile creators with 120Hz AMOLED screen and rapid 65W charging.",
    price: 899,
    brand: "Samsung",
    category: "Electronics / Mobile",
    rating: 4.7,
    images: ["/images/smartphone.svg", "/images/headphones.svg"],
    stock: 15,
    variants: [
      { id: "mpx-256-blk", label: "256 GB — Phantom Black", color: "#09090b", priceDelta: 0, stock: 9 },
      { id: "mpx-512-emr", label: "512 GB — Emerald Green", color: "#065f46", priceDelta: 120, stock: 6 },
    ],
  },
];

export function getProductById(id: string): Product {
  const existing = products.find((product) => product.id === id);
  if (existing) {
    return existing;
  }

  return {
    id,
    name: `Product ${id}`,
    description: `Preview item for dynamic product route /products/${id}.`,
    price: 149,
    brand: "CommerceCom",
    category: "Electronics",
    rating: 4.5,
    images: ["/images/smartphone.svg"],
    stock: 10,
    variants: [
      { id: `${id}-std`, label: "Standard Edition", color: "#18181b", priceDelta: 0, stock: 6 },
      { id: `${id}-pro`, label: "Pro Edition", color: "#52525b", priceDelta: 40, stock: 4 },
    ],
  };
}
