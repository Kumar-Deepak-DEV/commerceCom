"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  clearPlaceholderRoleCookie,
  requireAdminSession,
  setPlaceholderRoleCookie,
} from "@/lib/auth/admin";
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
  revalidatePath("/products");
  revalidatePath("/admin");
  if (productId) {
    revalidatePath(`/products/${productId}`);
    revalidatePath(`/admin/products/${productId}/edit`);
  }
  revalidateTag("products", { expire: 0 });
}

/**
 * Placeholder auth actions for testing server-side authorization in /admin.
 */
export async function signInAsPlaceholderAdminAction(): Promise<void> {
  await setPlaceholderRoleCookie("admin");
  revalidatePath("/admin");
  revalidatePath("/admin/products/new");
}

export async function signInAsPlaceholderCustomerAction(): Promise<void> {
  await setPlaceholderRoleCookie("customer");
  revalidatePath("/admin");
  revalidatePath("/admin/products/new");
}

export async function signOutPlaceholderAction(): Promise<void> {
  await clearPlaceholderRoleCookie();
  revalidatePath("/admin");
  revalidatePath("/admin/products/new");
}

/**
 * Server Action: Create a new product in MongoDB after server-side auth & Zod validation.
 */
export async function createProductAction(
  _prevState: ProductActionState,
  formData: FormData
): Promise<ProductActionState> {
  const submittedValues = readRawSubmittedValues(formData);

  const auth = await requireAdminSession();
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

  try {
    const created = await createProduct(validation.data);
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

  const auth = await requireAdminSession();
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

  let updatedId: string | null = null;
  let updatedName = "";

  try {
    const updated = await replaceProduct(productId, validation.data);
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
    `/admin?status=updated&name=${encodeURIComponent(updatedName)}&id=${encodeURIComponent(updatedId)}`
  );
}

/**
 * Server Action: Delete a product from MongoDB (bound with product ID and redirect flag).
 */
export async function deleteProductAction(
  productId: string,
  redirectAfterDelete: boolean
): Promise<DeleteActionState> {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    return {
      success: false,
      message: auth.message,
    };
  }

  try {
    const deleted = await deleteProduct(productId);
    if (!deleted) {
      return {
        success: false,
        message: "Product no longer exists or has already been deleted.",
      };
    }

    revalidateProductViews(productId);
  } catch (error) {
    console.error("deleteProductAction failed:", error);
    return {
      success: false,
      message: "Unable to delete product due to a server error. Please try again.",
    };
  }

  if (redirectAfterDelete) {
    redirect("/admin?status=deleted");
  }

  return {
    success: true,
    message: "Product deleted from MongoDB.",
  };
}
