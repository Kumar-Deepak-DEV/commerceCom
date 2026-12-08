import { getDashboardDateRanges } from "@/lib/date-ranges";
import { connectToDatabase } from "@/lib/mongodb";
import type { OrderStatus } from "@/lib/order-status";
import { listAllOrders, type OrderDTO } from "@/lib/services/order.service";
import OrderModel from "@/models/Order";
import ProductModel from "@/models/Product";
import RevenueEntryModel from "@/models/RevenueEntry";
import UserModel from "@/models/User";

export interface DailyRevenuePoint {
  date: string;
  label: string;
  amount: number;
}

export interface AdminStatsDTO {
  orders: {
    total: number;
    pending: number;
    inProgress: number;
    delivered: number;
    cancelledOrRejected: number;
    returnRequested: number;
    returned: number;
  };
  revenue: {
    today: number;
    yesterday: number;
    thisWeek: number;
    lastWeek: number;
    thisMonth: number;
    total: number;
    last7Days: DailyRevenuePoint[];
  };
  catalog: {
    totalProducts: number;
    totalCustomers: number;
  };
  lowStockProducts: {
    id: string;
    name: string;
    category: string;
    stock: number;
    price: number;
  }[];
  recentOrders: OrderDTO[];
}

async function sumRevenueInRange(start: Date, end?: Date): Promise<number> {
  const match: Record<string, unknown> = {
    createdAt: end ? { $gte: start, $lt: end } : { $gte: start },
  };

  const res = await RevenueEntryModel.aggregate<{ total: number }>([
    { $match: match },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);

  return Number((res[0]?.total ?? 0).toFixed(2));
}

/**
 * Compute all admin dashboard statistics on the server using MongoDB aggregations.
 */
export async function getAdminDashboardStats(): Promise<AdminStatsDTO> {
  await connectToDatabase();
  const ranges = getDashboardDateRanges();

  const [
    statusCountsAgg,
    todayRev,
    yesterdayRev,
    thisWeekRev,
    lastWeekRev,
    thisMonthRev,
    totalRevAgg,
    dailyAgg,
    totalProducts,
    totalCustomers,
    lowStockDocs,
    recentOrdersResult,
  ] = await Promise.all([
    OrderModel.aggregate<{ _id: OrderStatus; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    sumRevenueInRange(ranges.todayStart),
    sumRevenueInRange(ranges.yesterdayStart, ranges.todayStart),
    sumRevenueInRange(ranges.thisWeekStart),
    sumRevenueInRange(ranges.lastWeekStart, ranges.lastWeekEnd),
    sumRevenueInRange(ranges.thisMonthStart),
    RevenueEntryModel.aggregate<{ total: number }>([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    RevenueEntryModel.aggregate<{ _id: string; amount: number }>([
      { $match: { createdAt: { $gte: ranges.sevenDaysStart } } },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          amount: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    ProductModel.countDocuments({ isActive: { $ne: false } }),
    UserModel.countDocuments({ role: "USER" }),
    ProductModel.find({ isActive: { $ne: false }, stock: { $lte: 5 } })
      .sort({ stock: 1, _id: -1 })
      .limit(8)
      .select("name category stock price")
      .lean<
        {
          _id: unknown;
          name: string;
          category?: string;
          stock: number;
          price: number;
        }[]
      >(),
    listAllOrders({ page: 1, limit: 8 }),
  ]);

  const countByStatus = new Map<OrderStatus, number>(
    statusCountsAgg.map((entry) => [entry._id, entry.count])
  );

  const countOf = (status: OrderStatus) => countByStatus.get(status) ?? 0;
  const totalOrders = Array.from(countByStatus.values()).reduce(
    (sum, value) => sum + value,
    0
  );

  const dailyMap = new Map(dailyAgg.map((d) => [d._id, d.amount]));
  const last7Days: DailyRevenuePoint[] = [];
  for (let offset = 0; offset < 7; offset += 1) {
    const day = new Date(ranges.sevenDaysStart);
    day.setDate(day.getDate() + offset);
    const isoDate = day.toISOString().slice(0, 10);
    const label = day.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    last7Days.push({
      date: isoDate,
      label,
      amount: Number((dailyMap.get(isoDate) ?? 0).toFixed(2)),
    });
  }

  return {
    orders: {
      total: totalOrders,
      pending: countOf("PENDING"),
      inProgress: countOf("CONFIRMED") + countOf("SHIPPED"),
      delivered: countOf("DELIVERED"),
      cancelledOrRejected: countOf("CANCELLED") + countOf("REJECTED"),
      returnRequested: countOf("RETURN_REQUESTED"),
      returned: countOf("RETURNED"),
    },
    revenue: {
      today: todayRev,
      yesterday: yesterdayRev,
      thisWeek: thisWeekRev,
      lastWeek: lastWeekRev,
      thisMonth: thisMonthRev,
      total: Number((totalRevAgg[0]?.total ?? 0).toFixed(2)),
      last7Days,
    },
    catalog: {
      totalProducts,
      totalCustomers,
    },
    lowStockProducts: lowStockDocs.map((doc) => ({
      id: String(doc._id),
      name: doc.name,
      category: doc.category || "General",
      stock: Number(doc.stock) || 0,
      price: Number(doc.price) || 0,
    })),
    recentOrders: recentOrdersResult.orders,
  };
}
