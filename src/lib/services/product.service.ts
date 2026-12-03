import { unstable_cache } from "next/cache";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import type {
  ProductApiInput,
  ProductPatchInput,
} from "@/lib/validations/product.schema";
import ProductModel, { type IProductVariant } from "@/models/Product";
import type { Product, ProductsApiResponse } from "@/types/product";

export interface ProductQueryParams {
  category?: string;
  subCategory?: string;
  search?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

interface RawLeanProduct {
  _id: unknown;
  slug?: string;
  name: string;
  description?: string;
  price: number;
  brand?: string;
  category?: string;
  subCategory?: string;
  rating?: number;
  numReviews?: number;
  images?: string[];
  stock?: number;
  variants?: IProductVariant[];
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function slugify(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base || "product"}-${Date.now().toString(36)}`;
}

function serializeProduct(doc: RawLeanProduct): Product {
  const images =
    Array.isArray(doc.images) && doc.images.length > 0
      ? doc.images.filter((img) => typeof img === "string" && img.trim() !== "")
      : [];

  const variants: Product["variants"] = Array.isArray(doc.variants)
    ? doc.variants.map((variant) => ({
        id: String(variant.id),
        label: String(variant.label),
        color: String(variant.color),
        priceDelta: Number(variant.priceDelta) || 0,
        stock: Number(variant.stock) || 0,
      }))
    : [];

  return {
    id: String(doc._id),
    slug: doc.slug || undefined,
    name: doc.name,
    description: doc.description ?? "",
    price: Number(doc.price) || 0,
    brand: doc.brand || "CommerceCom",
    category: doc.category || "General",
    subCategory: doc.subCategory || undefined,
    rating: Number(doc.rating ?? 4.5),
    reviewCount: Number(doc.numReviews ?? 0),
    images: images.length > 0 ? images : ["/images/smartphone.svg"],
    stock: Number(doc.stock ?? 0),
    variants,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : undefined,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : undefined,
  };
}

function buildLookupQuery(id: string): Record<string, unknown> {
  const trimmed = id.trim();
  if (mongoose.Types.ObjectId.isValid(trimmed)) {
    return { _id: trimmed };
  }

  return {
    $or: [
      { slug: trimmed.toLowerCase() },
      { "variants.id": `${trimmed}-std` },
    ],
  };
}

/**
 * List products from MongoDB with optional category, subcategory, search, sort, and pagination.
 */
export async function listProducts(
  params: ProductQueryParams = {}
): Promise<ProductsApiResponse> {
  await connectToDatabase();

  const filter: Record<string, unknown> = { isActive: { $ne: false } };

  if (params.category && params.category.trim()) {
    filter.category = {
      $regex: `^${escapeRegex(params.category.trim())}$`,
      $options: "i",
    };
  }

  if (params.subCategory && params.subCategory.trim()) {
    filter.subCategory = {
      $regex: `^${escapeRegex(params.subCategory.trim())}$`,
      $options: "i",
    };
  }

  if (params.search && params.search.trim()) {
    const searchRegex = new RegExp(escapeRegex(params.search.trim()), "i");
    filter.$or = [
      { name: searchRegex },
      { description: searchRegex },
      { brand: searchRegex },
      { category: searchRegex },
      { subCategory: searchRegex },
    ];
  }

  let sortStage: Record<string, 1 | -1> = { createdAt: -1, _id: -1 };
  if (params.sort === "price-asc") {
    sortStage = { price: 1, _id: -1 };
  } else if (params.sort === "price-desc") {
    sortStage = { price: -1, _id: -1 };
  } else if (params.sort === "rating") {
    sortStage = { rating: -1, _id: -1 };
  }

  const page =
    typeof params.page === "number" && Number.isFinite(params.page) && params.page > 0
      ? Math.floor(params.page)
      : 1;
  const limit =
    typeof params.limit === "number" && Number.isFinite(params.limit) && params.limit > 0
      ? Math.min(Math.floor(params.limit), 200)
      : 48;

  const skip = (page - 1) * limit;

  const [docs, total] = await Promise.all([
    ProductModel.find(filter).sort(sortStage).skip(skip).limit(limit).lean<RawLeanProduct[]>(),
    ProductModel.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    products: docs.map(serializeProduct),
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}

/**
 * Find a single product by MongoDB ObjectId, slug, or legacy numeric ID.
 */
export async function getProductById(id: string): Promise<Product | null> {
  if (!id || !id.trim()) return null;

  await connectToDatabase();
  const doc = await ProductModel.findOne(buildLookupQuery(id)).lean<RawLeanProduct | null>();

  return doc ? serializeProduct(doc) : null;
}

/**
 * Create a new product document in MongoDB.
 */
export async function createProduct(input: ProductApiInput): Promise<Product> {
  await connectToDatabase();

  const imageUrl = input.imageUrl?.trim() || "/images/smartphone.svg";
  const stock = input.stock ?? 0;

  const created = await ProductModel.create({
    name: input.name.trim(),
    slug: slugify(input.name),
    description: input.description?.trim() ?? "",
    price: input.price,
    stock,
    category: input.category?.trim() || "General",
    brand: input.brand?.trim() || "CommerceCom",
    images: [imageUrl],
    variants: [
      {
        id: `${Date.now().toString(36)}-std`,
        label: "Standard Edition",
        color: "#18181b",
        priceDelta: 0,
        stock,
      },
    ],
    isActive: true,
  });

  return serializeProduct(created.toObject() as RawLeanProduct);
}

/**
 * Replace an existing product's editable fields in MongoDB (PUT / Edit form).
 */
export async function replaceProduct(
  id: string,
  input: ProductApiInput
): Promise<Product | null> {
  if (!id || !id.trim()) return null;

  await connectToDatabase();

  const existing = await ProductModel.findOne(buildLookupQuery(id));
  if (!existing) {
    return null;
  }

  existing.name = input.name.trim();
  existing.description = input.description?.trim() ?? "";
  existing.price = input.price;
  existing.stock = input.stock ?? 0;
  existing.category = input.category?.trim() || "General";
  if (input.brand?.trim()) {
    existing.brand = input.brand.trim();
  }
  const imageUrl = input.imageUrl?.trim() || "/images/smartphone.svg";
  existing.images = [imageUrl];

  const saved = await existing.save();
  return serializeProduct(saved.toObject() as RawLeanProduct);
}

/**
 * Partially update only the supplied fields of an existing product in MongoDB (PATCH).
 */
export async function patchProduct(
  id: string,
  input: ProductPatchInput
): Promise<Product | null> {
  if (!id || !id.trim()) return null;

  await connectToDatabase();

  const existing = await ProductModel.findOne(buildLookupQuery(id));
  if (!existing) {
    return null;
  }

  if (input.name !== undefined) existing.name = input.name.trim();
  if (input.description !== undefined) existing.description = input.description.trim();
  if (input.price !== undefined) existing.price = input.price;
  if (input.stock !== undefined) existing.stock = input.stock;
  if (input.category !== undefined) existing.category = input.category.trim();
  if (input.brand !== undefined) existing.brand = input.brand.trim();
  if (input.imageUrl !== undefined) {
    const trimmedUrl = input.imageUrl.trim();
    existing.images = [trimmedUrl || "/images/smartphone.svg"];
  }

  const saved = await existing.save();
  return serializeProduct(saved.toObject() as RawLeanProduct);
}

/**
 * Delete a product from MongoDB by ID, slug, or legacy ID.
 */
export async function deleteProduct(id: string): Promise<boolean> {
  if (!id || !id.trim()) return false;

  await connectToDatabase();
  const deleted = await ProductModel.findOneAndDelete(buildLookupQuery(id));
  return Boolean(deleted);
}

/**
 * Cached product listing query for ISR Server Components (60s + tag 'products').
 */
export const getCachedProducts = unstable_cache(
  async (params: ProductQueryParams = {}) => listProducts(params),
  ["products-list"],
  {
    revalidate: 60,
    tags: ["products"],
  }
);

/**
 * Cached single product query for SSG + ISR Server Components (60s + tag 'products').
 */
export const getCachedProductById = unstable_cache(
  async (id: string) => getProductById(id),
  ["product-detail"],
  {
    revalidate: 60,
    tags: ["products"],
  }
);
