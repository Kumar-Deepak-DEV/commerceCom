import { NextRequest, NextResponse } from "next/server";
import { requireActionUser } from "@/lib/auth-helpers";
import { listAllOrders, listUserOrders } from "@/lib/services/order.service";

/**
 * GET /api/orders
 * Returns the logged-in user's own orders, or all orders for ADMIN users.
 */
export async function GET(request: NextRequest) {
  try {
    const auth = await requireActionUser();
    if (!auth.ok || !auth.user) {
      return NextResponse.json({ error: auth.message }, { status: auth.status });
    }

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status") ?? undefined;

    if (auth.user.role === "ADMIN") {
      const search = searchParams.get("search") ?? undefined;
      const page = Number.parseInt(searchParams.get("page") ?? "1", 10) || 1;
      const limit = Number.parseInt(searchParams.get("limit") ?? "20", 10) || 20;

      const result = await listAllOrders({ status, search, page, limit });
      return NextResponse.json(result, { status: 200 });
    }

    const orders = await listUserOrders(auth.user.id, status);
    return NextResponse.json({ orders }, { status: 200 });
  } catch (error) {
    console.error("GET /api/orders failed:", error);
    return NextResponse.json(
      { error: "Unable to load orders right now." },
      { status: 500 }
    );
  }
}
