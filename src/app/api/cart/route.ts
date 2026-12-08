import { NextRequest, NextResponse } from "next/server";
import { requireActionUser } from "@/lib/auth-helpers";
import {
  getCartForUser,
  mergeAndSaveCart,
  replaceUserCart,
} from "@/lib/services/cart.service";
import { cartSyncSchema } from "@/lib/validations/cart.schema";

/**
 * GET /api/cart
 * Retrieve the authenticated user's cart from MongoDB.
 */
export async function GET() {
  try {
    const auth = await requireActionUser();
    if (!auth.ok || !auth.user) {
      return NextResponse.json({ error: auth.message }, { status: auth.status });
    }

    const items = await getCartForUser(auth.user.id);
    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    console.error("GET /api/cart failed:", error);
    return NextResponse.json(
      { error: "Unable to load your cart right now." },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/cart
 * Merge (on login) or replace the authenticated user's cart in MongoDB.
 */
export async function PUT(request: NextRequest) {
  try {
    const auth = await requireActionUser();
    if (!auth.ok || !auth.user) {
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

    const parsed = cartSyncSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid cart payload.",
          details: parsed.error.issues.map((issue) => issue.message),
        },
        { status: 400 }
      );
    }

    const items =
      parsed.data.mode === "merge"
        ? await mergeAndSaveCart(auth.user.id, parsed.data.items)
        : await replaceUserCart(auth.user.id, parsed.data.items);

    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    console.error("PUT /api/cart failed:", error);
    return NextResponse.json(
      { error: "Unable to sync your cart right now." },
      { status: 500 }
    );
  }
}
