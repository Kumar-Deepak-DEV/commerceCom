import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, requireActionAdmin } from "@/lib/auth-helpers";
import {
  deleteProduct,
  getProductById,
  patchProduct,
  replaceProduct,
} from "@/lib/services/product.service";
import {
  extractZodFieldErrors,
  productApiSchema,
  productPatchSchema,
} from "@/lib/validations/product.schema";

interface ProductRouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/products/[id]
 * Public endpoint retrieving a single active product (or inactive for ADMIN).
 */
export async function GET(_request: NextRequest, context: ProductRouteContext) {
  try {
    const { id } = await context.params;
    const currentUser = await getCurrentUser();
    const product = await getProductById(id, {
      includeInactive: currentUser?.role === "ADMIN",
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json(product, { status: 200 });
  } catch (error) {
    console.error("GET /api/products/[id] failed:", error);
    return NextResponse.json(
      { error: "Unable to retrieve product right now." },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/products/[id]
 * Admin-only endpoint replacing an existing product.
 */
export async function PUT(request: NextRequest, context: ProductRouteContext) {
  try {
    const auth = await requireActionAdmin();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.message }, { status: auth.status });
    }

    const { id } = await context.params;

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Malformed JSON in request body." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Request body must be a JSON object." },
        { status: 400 }
      );
    }

    const parsed = productApiSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          fieldErrors: extractZodFieldErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const updated = await replaceProduct(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${updated.id}`);
    revalidatePath(`/products/${id}`);
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    revalidateTag("products", { expire: 0 });

    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error("PUT /api/products/[id] failed:", error);
    return NextResponse.json(
      { error: "Unable to update product right now." },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/products/[id]
 * Admin-only endpoint partially updating supplied product fields.
 */
export async function PATCH(request: NextRequest, context: ProductRouteContext) {
  try {
    const auth = await requireActionAdmin();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.message }, { status: auth.status });
    }

    const { id } = await context.params;

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Malformed JSON in request body." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Request body must be a JSON object." },
        { status: 400 }
      );
    }

    const parsed = productPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          fieldErrors: extractZodFieldErrors(parsed.error),
          details: parsed.error.issues.map((issue) => issue.message),
        },
        { status: 400 }
      );
    }

    const updated = await patchProduct(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${updated.id}`);
    revalidatePath(`/products/${id}`);
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    revalidateTag("products", { expire: 0 });

    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/products/[id] failed:", error);
    return NextResponse.json(
      { error: "Unable to update product right now." },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/products/[id]
 * Admin-only endpoint deleting (or soft-deleting if in existing orders) a product.
 * Returns 204 No Content without a body.
 */
export async function DELETE(_request: NextRequest, context: ProductRouteContext) {
  try {
    const auth = await requireActionAdmin();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.message }, { status: auth.status });
    }

    const { id } = await context.params;
    const result = await deleteProduct(id);

    if (!result.deleted) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    revalidateTag("products", { expire: 0 });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("DELETE /api/products/[id] failed:", error);
    return NextResponse.json(
      { error: "Unable to delete product right now." },
      { status: 500 }
    );
  }
}
