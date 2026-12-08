import { NextRequest, NextResponse } from "next/server";
import { requireActionUser } from "@/lib/auth-helpers";
import { getOrderByIdForActor } from "@/lib/services/order.service";

interface OrderRouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/orders/[id]
 * Returns order details if the requester is the owner or an ADMIN.
 */
export async function GET(_request: NextRequest, context: OrderRouteContext) {
  try {
    const auth = await requireActionUser();
    if (!auth.ok || !auth.user) {
      return NextResponse.json({ error: auth.message }, { status: auth.status });
    }

    const { id } = await context.params;
    const result = await getOrderByIdForActor(id, {
      id: auth.user.id,
      role: auth.user.role,
    });

    if (result.status !== 200) {
      if (result.status === 403) {
        return NextResponse.json(
          { error: "Forbidden: You cannot access another user's order." },
          { status: 403 }
        );
      }
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ order: result.order }, { status: 200 });
  } catch (error) {
    console.error("GET /api/orders/[id] failed:", error);
    return NextResponse.json(
      { error: "Unable to retrieve order details right now." },
      { status: 500 }
    );
  }
}
