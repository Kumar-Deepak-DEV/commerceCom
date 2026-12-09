import { unstable_cache } from "next/cache";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import type {
  ProductApiInput,
  ProductPatchInput,
} from "@/lib/validations/product.schema";
import OrderModel from "@/models/Order";
import ProductModel, { type IProductVariant } from "@/models/Product";
import type { Product, ProductsApiResponse } from "@/types/product";

export interface ProductQueryParams {
  ids?: string[];
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sort?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}

export interface CatalogFacets {
  categories: { name: string; count: number; subCategories: string[] }[];
  brands: string[];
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
  isActive?: boolean;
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

export function serializeProduct(doc: RawLeanProduct): Product {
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
    rating: Number(doc.rating ?? 0),
    reviewCount: Number(doc.numReviews ?? 0),
    images: images.length > 0 ? images : ["/images/smartphone.svg"],
    stock: Number(doc.stock ?? 0),
    variants,
    isActive: doc.isActive !== false,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : undefined,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : undefined,
  };
}

export function buildProductLookupQuery(id: string): Record<string, unknown> {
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
 * List products from MongoDB with filtering, sorting, and pagination.
 */
export async function listProducts(
  params: ProductQueryParams = {}
): Promise<ProductsApiResponse> {
  await connectToDatabase();

  const filter: Record<string, unknown> = params.includeInactive
    ? {}
    : { isActive: { $ne: false } };

  if (params.ids && params.ids.length > 0) {
    const validObjectIds = params.ids
      .map((id) => id.trim())
      .filter((id) => mongoose.Types.ObjectId.isValid(id))
      .map((id) => new mongoose.Types.ObjectId(id));
    filter._id = { $in: validObjectIds };
  }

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

  if (params.brand && params.brand.trim()) {
    filter.brand = {
      $regex: `^${escapeRegex(params.brand.trim())}$`,
      $options: "i",
    };
  }

  const priceFilter: Record<string, number> = {};
  if (typeof params.minPrice === "number" && Number.isFinite(params.minPrice)) {
    priceFilter.$gte = params.minPrice;
  }
  if (typeof params.maxPrice === "number" && Number.isFinite(params.maxPrice)) {
    priceFilter.$lte = params.maxPrice;
  }
  if (Object.keys(priceFilter).length > 0) {
    filter.price = priceFilter;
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
  } else if (params.sort === "newest") {
    sortStage = { createdAt: -1, _id: -1 };
  }

  const page =
    typeof params.page === "number" && Number.isFinite(params.page) && params.page > 0
      ? Math.floor(params.page)
      : 1;
  const limit =
    typeof params.limit === "number" && Number.isFinite(params.limit) && params.limit > 0
      ? Math.min(Math.floor(params.limit), 200)
      : 24;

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
 * Retrieve distinct active categories, subcategories, and top brands from MongoDB.
 */
export async function getCatalogFacets(): Promise<CatalogFacets> {
  await connectToDatabase();

  const [categoryAgg, brandDocs] = await Promise.all([
    ProductModel.aggregate<{
      _id: string;
      count: number;
      subCategories: string[];
    }>([
      { $match: { isActive: { $ne: false } } },
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
          subCategories: { $addToSet: "$subCategory" },
        },
      },
      { $sort: { count: -1, _id: 1 } },
    ]),
    ProductModel.distinct<string>("brand", { isActive: { $ne: false } }),
  ]);

  const categories = categoryAgg
    .filter((entry) => Boolean(entry._id))
    .map((entry) => ({
      name: entry._id,
      count: entry.count,
      subCategories: entry.subCategories.filter(Boolean).sort(),
    }));

  const brands = brandDocs
    .map((b) => String(b))
    .filter(Boolean)
    .sort()
    .slice(0, 30);

  return { categories, brands };
}

/**
 * Find a single product by MongoDB ObjectId, slug, or legacy numeric ID.
 */
export async function getProductById(
  id: string,
  options: { includeInactive?: boolean } = {}
): Promise<Product | null> {
  if (!id || !id.trim()) return null;

  await connectToDatabase();
  const lookup = buildProductLookupQuery(id);
  const query = options.includeInactive
    ? lookup
    : { ...lookup, isActive: { $ne: false } };

  const doc = await ProductModel.findOne(query).lean<RawLeanProduct | null>();
  return doc ? serializeProduct(doc) : null;
}

/**
 * Create a new product document in MongoDB.
 */
export async function createProduct(input: ProductApiInput): Promise<Product> {
  await connectToDatabase();

  const cleanedImages =
    input.images && input.images.length > 0
      ? input.images.map((u) => u.trim()).filter(Boolean)
      : [input.imageUrl?.trim() || "/images/smartphone.svg"];

  const stock = input.stock ?? 0;

  const created = await ProductModel.create({
    name: input.name.trim(),
    slug: slugify(input.name),
    description: input.description?.trim() ?? "",
    price: input.price,
    stock,
    category: input.category?.trim() || "General",
    subCategory: input.subCategory?.trim() || "",
    brand: input.brand?.trim() || "CommerceCom",
    images: cleanedImages.length > 0 ? cleanedImages : ["/images/smartphone.svg"],
    variants: [
      {
        id: `${Date.now().toString(36)}-std`,
        label: "Standard Edition",
        color: "#18181b",
        priceDelta: 0,
        stock,
      },
    ],
    rating: 0,
    numReviews: 0,
    isActive: input.isActive !== false,
  });

  return serializeProduct(created.toObject() as RawLeanProduct);
}

/**
 * Replace an existing product's editable fields in MongoDB.
 */
export async function replaceProduct(
  id: string,
  input: ProductApiInput
): Promise<Product | null> {
  if (!id || !id.trim()) return null;

  await connectToDatabase();

  const existing = await ProductModel.findOne(buildProductLookupQuery(id));
  if (!existing) {
    return null;
  }

  existing.name = input.name.trim();
  existing.description = input.description?.trim() ?? "";
  existing.price = input.price;
  existing.stock = input.stock ?? 0;
  existing.category = input.category?.trim() || "General";
  if (input.subCategory !== undefined) {
    existing.subCategory = input.subCategory.trim();
  }
  if (input.brand?.trim()) {
    existing.brand = input.brand.trim();
  }
  if (input.isActive !== undefined) {
    existing.isActive = input.isActive;
  }
  if (input.images && input.images.length > 0) {
    const cleaned = input.images.map((u) => u.trim()).filter(Boolean);
    existing.images = cleaned.length > 0 ? cleaned : ["/images/smartphone.svg"];
  } else {
    const imageUrl = input.imageUrl?.trim() || "/images/smartphone.svg";
    existing.images = [imageUrl];
  }

  const saved = await existing.save();
  return serializeProduct(saved.toObject() as RawLeanProduct);
}

/**
 * Partially update only the supplied fields of an existing product in MongoDB.
 */
export async function patchProduct(
  id: string,
  input: ProductPatchInput
): Promise<Product | null> {
  if (!id || !id.trim()) return null;

  await connectToDatabase();

  const existing = await ProductModel.findOne(buildProductLookupQuery(id));
  if (!existing) {
    return null;
  }

  if (input.name !== undefined) existing.name = input.name.trim();
  if (input.description !== undefined) existing.description = input.description.trim();
  if (input.price !== undefined) existing.price = input.price;
  if (input.stock !== undefined) existing.stock = input.stock;
  if (input.category !== undefined) existing.category = input.category.trim();
  if (input.subCategory !== undefined) existing.subCategory = input.subCategory.trim();
  if (input.brand !== undefined) existing.brand = input.brand.trim();
  if (input.isActive !== undefined) existing.isActive = input.isActive;
  if (input.images !== undefined && input.images.length > 0) {
    const cleaned = input.images.map((u) => u.trim()).filter(Boolean);
    existing.images = cleaned.length > 0 ? cleaned : ["/images/smartphone.svg"];
  } else if (input.imageUrl !== undefined) {
    const trimmedUrl = input.imageUrl.trim();
    existing.images = [trimmedUrl || "/images/smartphone.svg"];
  }

  const saved = await existing.save();
  return serializeProduct(saved.toObject() as RawLeanProduct);
}

/**
 * Delete a product from MongoDB.
 * Uses soft delete (isActive: false) when the product is referenced by existing orders.
 */
export async function deleteProduct(
  id: string
): Promise<{ deleted: boolean; softDeleted: boolean }> {
  if (!id || !id.trim()) return { deleted: false, softDeleted: false };

  await connectToDatabase();
  const existing = await ProductModel.findOne(buildProductLookupQuery(id));
  if (!existing) {
    return { deleted: false, softDeleted: false };
  }

  const hasOrders = await OrderModel.exists({ "items.product": existing._id });
  if (hasOrders) {
    existing.isActive = false;
    await existing.save();
    return { deleted: true, softDeleted: true };
  }

  await ProductModel.deleteOne({ _id: existing._id });
  return { deleted: true, softDeleted: false };
}

/**
 * Run a read query safely during `next build` when MongoDB may not yet be reachable,
 * while always throwing real errors at runtime.
 */
async function withBuildFallback<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (process.env.NEXT_PHASE === "phase-production-build") {
      console.warn(
        "Build-time MongoDB query failed; using empty fallback so ISR populates at runtime:",
        error instanceof Error ? error.message : String(error)
      );
      return fallback;
    }
    throw error;
  }
}

const cachedProductsQuery = unstable_cache(
  async (params: ProductQueryParams = {}) => listProducts(params),
  ["products-list"],
  {
    revalidate: 60,
    tags: ["products"],
  }
);

const cachedProductByIdQuery = unstable_cache(
  async (id: string) => getProductById(id),
  ["product-detail"],
  {
    revalidate: 60,
    tags: ["products"],
  }
);

const cachedCatalogFacetsQuery = unstable_cache(
  async () => getCatalogFacets(),
  ["catalog-facets"],
  {
    revalidate: 60,
    tags: ["products"],
  }
);

export async function getCachedProducts(
  params: ProductQueryParams = {}
): Promise<ProductsApiResponse> {
  return withBuildFallback(() => cachedProductsQuery(params), {
    products: [],
    pagination: {
      page: params.page ?? 1,
      limit: params.limit ?? 24,
      total: 0,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
  });
}

export async function getCachedProductById(id: string): Promise<Product | null> {
  return withBuildFallback(() => cachedProductByIdQuery(id), null);
}

export async function getCachedCatalogFacets(): Promise<CatalogFacets> {
  return withBuildFallback(() => cachedCatalogFacetsQuery(), {
    categories: [],
    brands: [],
  });
}
