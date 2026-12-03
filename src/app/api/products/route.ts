import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/auth/admin";
import { createProduct, listProducts } from "@/lib/services/product.service";
import {
  extractZodFieldErrors,
  productApiSchema,
} from "@/lib/validations/product.schema";

/**
 * GET /api/products
 * Retrieve products from MongoDB with optional category, subCategory, search, sort, page, and limit.
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get("category") ?? undefined;
    const subCategory =
      searchParams.get("subCategory") ?? searchParams.get("subcategory") ?? undefined;
    const search = searchParams.get("search") ?? undefined;
    const sort = searchParams.get("sort") ?? undefined;

    const rawPage = searchParams.get("page");
    const rawLimit = searchParams.get("limit");
    const page = rawPage ? Number.parseInt(rawPage, 10) : 1;
    const limit = rawLimit ? Number.parseInt(rawLimit, 10) : 48;

    const data = await listProducts({
      category,
      subCategory,
      search,
      sort,
      page: Number.isFinite(page) && page > 0 ? page : 1,
      limit: Number.isFinite(limit) && limit > 0 ? limit : 48,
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
 * Create a validated product document in MongoDB (admin authorization required).
 */
export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAdminRequest(request);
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

    revalidatePath("/products");
    revalidatePath("/admin");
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
