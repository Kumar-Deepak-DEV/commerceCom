import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, requireActionAdmin } from "@/lib/auth-helpers";
import { createProduct, listProducts } from "@/lib/services/product.service";
import {
  extractZodFieldErrors,
  productApiSchema,
} from "@/lib/validations/product.schema";

/**
 * GET /api/products
 * Public endpoint returning products from MongoDB with optional filters and pagination.
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get("category") ?? undefined;
    const subCategory =
      searchParams.get("subCategory") ?? searchParams.get("subcategory") ?? undefined;
    const brand = searchParams.get("brand") ?? undefined;
    const search = searchParams.get("search") ?? undefined;
    const sort = searchParams.get("sort") ?? undefined;

    const rawMinPrice = searchParams.get("minPrice");
    const rawMaxPrice = searchParams.get("maxPrice");
    const minPrice = rawMinPrice ? Number(rawMinPrice) : undefined;
    const maxPrice = rawMaxPrice ? Number(rawMaxPrice) : undefined;

    const rawPage = searchParams.get("page");
    const rawLimit = searchParams.get("limit");
    const page = rawPage ? Number.parseInt(rawPage, 10) : 1;
    const limit = rawLimit ? Number.parseInt(rawLimit, 10) : 48;

    let includeInactive = false;
    if (searchParams.get("includeInactive") === "true") {
      const currentUser = await getCurrentUser();
      includeInactive = currentUser?.role === "ADMIN";
    }

    const rawIds = searchParams.get("ids");
    const ids = rawIds
      ? rawIds
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;

    const data = await listProducts({
      ids,
      category,
      subCategory,
      brand,
      minPrice: minPrice !== undefined && Number.isFinite(minPrice) ? minPrice : undefined,
      maxPrice: maxPrice !== undefined && Number.isFinite(maxPrice) ? maxPrice : undefined,
      search,
      sort,
      page: Number.isFinite(page) && page > 0 ? page : 1,
      limit: Number.isFinite(limit) && limit > 0 ? limit : 48,
      includeInactive,
    });

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("GET /api/products failed:", error);
    return NextResponse.json(
      { error: "Unable to load products right now." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/products
 * Admin-only endpoint to create a validated product document in MongoDB.
 */
export async function POST(request: NextRequest) {
  try {
    const auth = await requireActionAdmin();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.message }, { status: auth.status });
    }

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

    const created = await createProduct(parsed.data);

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/categories");
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    revalidateTag("products", { expire: 0 });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/products failed:", error);
    return NextResponse.json(
      { error: "Unable to create product right now." },
      { status: 500 }
    );
  }
}
