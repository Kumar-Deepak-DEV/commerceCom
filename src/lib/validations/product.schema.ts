import { z } from "zod";

const isValidImageUrl = (value: string): boolean => {
  if (value === "") return true;
  if (value.startsWith("/")) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const productNameSchema = z
  .string({ error: "Product name is required" })
  .trim()
  .min(2, "Product name must be at least 2 characters")
  .max(120, "Product name must be 120 characters or fewer");

export const productDescriptionSchema = z
  .string({ error: "Description must be text" })
  .trim()
  .max(2000, "Description must be 2000 characters or fewer");

export const productPriceSchema = z
  .number({ error: "Price must be a valid number" })
  .finite("Price must be a finite number")
  .min(0, "Price must be 0 or greater");

export const productStockSchema = z
  .number({ error: "Stock quantity must be a valid number" })
  .finite("Stock quantity must be a finite number")
  .int("Stock quantity must be a whole number")
  .min(0, "Stock quantity must be 0 or greater");

export const productCategorySchema = z
  .string({ error: "Category is required" })
  .trim()
  .min(1, "Category is required")
  .max(80, "Category must be 80 characters or fewer");

export const productImageUrlSchema = z
  .string({ error: "Image URL must be text" })
  .trim()
  .refine(
    isValidImageUrl,
    "Image URL must be an http(s) URL or a local path starting with /"
  );

export const productBrandSchema = z
  .string({ error: "Brand must be text" })
  .trim()
  .min(1, "Brand cannot be empty")
  .max(80, "Brand must be 80 characters or fewer");

/**
 * Shared form validation schema used by React Hook Form (client) and Server Actions.
 */
export const productFormSchema = z.object({
  name: productNameSchema,
  description: productDescriptionSchema,
  price: productPriceSchema,
  category: productCategorySchema,
  stock: productStockSchema,
  imageUrl: productImageUrlSchema,
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

/**
 * Shared API creation/replacement schema (supports optional category/stock/imageUrl/brand).
 */
export const productApiSchema = z.object({
  name: productNameSchema,
  description: productDescriptionSchema.optional(),
  price: productPriceSchema,
  category: productCategorySchema.optional(),
  subCategory: z.string().trim().max(80).optional(),
  stock: productStockSchema.optional(),
  imageUrl: productImageUrlSchema.optional(),
  images: z.array(productImageUrlSchema).max(6).optional(),
  brand: productBrandSchema.optional(),
  isActive: z.boolean().optional(),
});

export type ProductApiInput = z.infer<typeof productApiSchema>;

/**
 * Shared API partial update schema for PATCH requests (no defaults applied to omitted fields).
 */
export const productPatchSchema = productApiSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one valid product field must be provided for update",
  });

export type ProductPatchInput = z.infer<typeof productPatchSchema>;

export type ProductFieldErrors = Partial<
  Record<"name" | "description" | "price" | "category" | "stock" | "imageUrl" | "brand", string[]>
>;

/**
 * Convert a ZodError into field-keyed error arrays for form and JSON responses.
 */
export function extractZodFieldErrors(error: z.ZodError): ProductFieldErrors {
  const fieldErrors: ProductFieldErrors = {};

  for (const issue of error.issues) {
    const key = issue.path[0];
    if (
      key === "name" ||
      key === "description" ||
      key === "price" ||
      key === "category" ||
      key === "stock" ||
      key === "imageUrl" ||
      key === "brand"
    ) {
      fieldErrors[key] ??= [];
      fieldErrors[key].push(issue.message);
    }
  }

  return fieldErrors;
}

/**
 * Parse raw FormData values into typed primitives before running productFormSchema.
 * Keeps empty numeric inputs as undefined so Zod reports required-field errors instead of 0.
 */
export function parseProductFormData(formData: FormData): {
  name: string;
  description: string;
  price: unknown;
  category: string;
  stock: unknown;
  imageUrl: string;
} {
  const getString = (field: string): string => {
    const raw = formData.get(field);
    return typeof raw === "string" ? raw : "";
  };

  const parseOptionalNumber = (raw: string): unknown => {
    const trimmed = raw.trim();
    if (trimmed === "") return undefined;
    return Number(trimmed);
  };

  return {
    name: getString("name"),
    description: getString("description"),
    price: parseOptionalNumber(getString("price")),
    category: getString("category"),
    stock: parseOptionalNumber(getString("stock")),
    imageUrl: getString("imageUrl"),
  };
}
