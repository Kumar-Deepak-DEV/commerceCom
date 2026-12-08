import { NextResponse } from "next/server";
import { requireActionAdmin } from "@/lib/auth-helpers";
import { getAdminDashboardStats } from "@/lib/services/stats.service";

/**
 * GET /api/admin/stats
 * Admin-only endpoint returning aggregated order counts, revenue ledger totals, and low-stock items.
 */
export async function GET() {
  try {
    const auth = await requireActionAdmin();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.message }, { status: auth.status });
    }

    const stats = await getAdminDashboardStats();
    return NextResponse.json(stats, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/stats failed:", error);
    return NextResponse.json(
      { error: "Unable to load admin statistics right now." },
      { status: 500 }
    );
  }
}
