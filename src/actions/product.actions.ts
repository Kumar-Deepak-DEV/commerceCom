"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireActionAdmin } from "@/lib/auth-helpers";
import {
  createProduct,
  deleteProduct,
  replaceProduct,
} from "@/lib/services/product.service";
import {
  extractZodFieldErrors,
  parseProductFormData,
  type ProductFieldErrors,
  productFormSchema,
} from "@/lib/validations/product.schema";

export interface ProductFormSubmittedValues {
  name: string;
  description: string;
  price: string;
  category: string;
  stock: string;
  imageUrl: string;
}

export interface ProductActionState {
  success: boolean;
  message: string;
  fieldErrors?: ProductFieldErrors;
  values?: ProductFormSubmittedValues;
  createdProductId?: string;
}

export interface DeleteActionState {
  success: boolean;
  message: string;
}

function readRawSubmittedValues(formData: FormData): ProductFormSubmittedValues {
  const str = (key: string) => {
    const val = formData.get(key);
    return typeof val === "string" ? val : "";
  };

  return {
    name: str("name"),
    description: str("description"),
    price: str("price"),
    category: str("category"),
    stock: str("stock"),
    imageUrl: str("imageUrl"),
  };
}

function revalidateProductViews(productId?: string) {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  if (productId) {
    revalidatePath(`/products/${productId}`);
    revalidatePath(`/admin/products/${productId}/edit`);
  }
  revalidateTag("products", { expire: 0 });
}

/**
 * Server Action: Create a new product in MongoDB after ADMIN auth and Zod validation.
 */
export async function createProductAction(
  _prevState: ProductActionState,
  formData: FormData
): Promise<ProductActionState> {
  const submittedValues = readRawSubmittedValues(formData);

  const auth = await requireActionAdmin();
  if (!auth.ok) {
    return {
      success: false,
      message: auth.message,
      values: submittedValues,
    };
  }

  const parsedInput = parseProductFormData(formData);
  const validation = productFormSchema.safeParse(parsedInput);

  if (!validation.success) {
    return {
      success: false,
      message: "Please fix the validation errors below before submitting.",
      fieldErrors: extractZodFieldErrors(validation.error),
      values: submittedValues,
    };
  }

  const brand =
    typeof formData.get("brand") === "string"
      ? String(formData.get("brand")).trim()
      : "";
  const subCategory =
    typeof formData.get("subCategory") === "string"
      ? String(formData.get("subCategory")).trim()
      : "";

  try {
    const created = await createProduct({
      ...validation.data,
      brand: brand || undefined,
      subCategory: subCategory || undefined,
    });
    revalidateProductViews(created.id);

    return {
      success: true,
      message: `Product "${created.name}" created and saved to MongoDB.`,
      createdProductId: created.id,
    };
  } catch (error) {
    console.error("createProductAction failed:", error);
    return {
      success: false,
      message: "Unable to create product due to a server error. Please try again.",
      values: submittedValues,
    };
  }
}

/**
 * Server Action: Update an existing product in MongoDB (bound with product ID).
 */
export async function updateProductAction(
  productId: string,
  _prevState: ProductActionState,
  formData: FormData
): Promise<ProductActionState> {
  const submittedValues = readRawSubmittedValues(formData);

  const auth = await requireActionAdmin();
  if (!auth.ok) {
    return {
      success: false,
      message: auth.message,
      values: submittedValues,
    };
  }

  const parsedInput = parseProductFormData(formData);
  const validation = productFormSchema.safeParse(parsedInput);

  if (!validation.success) {
    return {
      success: false,
      message: "Please fix the validation errors below before saving.",
      fieldErrors: extractZodFieldErrors(validation.error),
      values: submittedValues,
    };
  }

  const brand =
    typeof formData.get("brand") === "string"
      ? String(formData.get("brand")).trim()
      : undefined;
  const subCategory =
    typeof formData.get("subCategory") === "string"
      ? String(formData.get("subCategory")).trim()
      : undefined;
  const isActiveRaw = formData.get("isActive");
  const isActive =
    isActiveRaw === null ? undefined : String(isActiveRaw) !== "false";

  let updatedId: string | null = null;
  let updatedName = "";

  try {
    const updated = await replaceProduct(productId, {
      ...validation.data,
      brand: brand || undefined,
      subCategory,
      isActive,
    });
    if (!updated) {
      return {
        success: false,
        message: "This product could not be found or may have been deleted.",
        values: submittedValues,
      };
    }

    updatedId = updated.id;
    updatedName = updated.name;
    revalidateProductViews(updated.id);
  } catch (error) {
    console.error("updateProductAction failed:", error);
    return {
      success: false,
      message: "Unable to update product due to a server error. Please try again.",
      values: submittedValues,
    };
  }

  redirect(
    `/admin/products?status=updated&name=${encodeURIComponent(updatedName)}&id=${encodeURIComponent(updatedId)}`
  );
}

/**
 * Server Action: Delete (or soft-delete if linked to orders) a product from MongoDB.
 */
export async function deleteProductAction(
  productId: string,
  redirectAfterDelete: boolean
): Promise<DeleteActionState> {
  const auth = await requireActionAdmin();
  if (!auth.ok) {
    return {
      success: false,
      message: auth.message,
    };
  }

  let softDeleted = false;

  try {
    const result = await deleteProduct(productId);
    if (!result.deleted) {
      return {
        success: false,
        message: "Product no longer exists or has already been deleted.",
      };
    }

    softDeleted = result.softDeleted;
    revalidateProductViews(productId);
  } catch (error) {
    console.error("deleteProductAction failed:", error);
    return {
      success: false,
      message: "Unable to delete product due to a server error. Please try again.",
    };
  }

  if (redirectAfterDelete) {
    redirect(`/admin/products?status=${softDeleted ? "archived" : "deleted"}`);
  }

  return {
    success: true,
    message: softDeleted
      ? "Product archived (isActive=false) because it is referenced by existing orders."
      : "Product deleted from MongoDB.",
  };
}
