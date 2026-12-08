import Link from "next/link";
import { STATUS_BADGE_CLASSES, STATUS_LABELS } from "@/lib/order-status";
import { listAllOrders } from "@/lib/services/order.service";

export const dynamic = "force-dynamic";

const ADMIN_ORDER_TABS = [
  { key: "PENDING", label: "Pending" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "RETURN_REQUESTED", label: "Return Requested" },
  { key: "RETURNED", label: "Returned" },
  { key: "CANCELLED", label: "Cancelled" },
  { key: "REJECTED", label: "Rejected" },
  { key: "ALL", label: "All Orders" },
] as const;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string;
    search?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  const activeStatus = (params.status || "PENDING").toUpperCase();
  const search = params.search?.trim() || "";
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  const result = await listAllOrders({
    status: activeStatus,
    search: search || undefined,
    page,
    limit: 15,
  });

  const buildUrl = (nextStatus: string, nextPage: number = 1) => {
    const qs = new URLSearchParams();
    qs.set("status", nextStatus);
    if (search) qs.set("search", search);
    if (nextPage > 1) qs.set("page", String(nextPage));
    return `/admin/orders?${qs.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Manage Orders</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Review customer orders and apply valid workflow status transitions.
          </p>
        </div>

        <form method="GET" action="/admin/orders" className="flex items-center gap-2">
          <input type="hidden" name="status" value={activeStatus} />
          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Order # or customer email..."
            aria-label="Search orders by order number or customer email"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Search
          </button>
        </form>
      </div>

      <div className="flex flex-wrap gap-2">
        {ADMIN_ORDER_TABS.map((tab) => {
          const isActive = activeStatus === tab.key;
          return (
            <Link
              key={tab.key}
              href={buildUrl(tab.key, 1)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
        {result.orders.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            No orders match this status or search filter.
          </p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                <th className="px-4 py-3 font-medium">Order #</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Items</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {result.orders.map((order) => {
                const count = order.items.reduce((sum, i) => sum + i.quantity, 0);
                return (
                  <tr key={order.id}>
                    <td className="px-4 py-3 font-mono font-semibold">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {order.customerName || order.shippingAddress.fullName}
                      </p>
                      <p className="text-slate-500">{order.customerEmail || "—"}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 font-mono">{count}</td>
                    <td className="px-4 py-3 font-mono font-semibold">
                      ${order.total}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          STATUS_BADGE_CLASSES[order.status]
                        }`}
                      >
                        {STATUS_LABELS[order.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="rounded-lg border border-slate-300 px-3 py-1 font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        Inspect &rarr;
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {result.pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs">
          <Link
            href={buildUrl(activeStatus, Math.max(1, page - 1))}
            className={`rounded-lg border border-slate-300 px-3 py-1.5 ${
              page <= 1 ? "pointer-events-none opacity-40" : "hover:bg-slate-100"
            }`}
          >
            &larr; Previous
          </Link>
          <span>
            Page {result.pagination.page} of {result.pagination.totalPages} (
            {result.pagination.total} total)
          </span>
          <Link
            href={buildUrl(
              activeStatus,
              Math.min(result.pagination.totalPages, page + 1)
            )}
            className={`rounded-lg border border-slate-300 px-3 py-1.5 ${
              page >= result.pagination.totalPages
                ? "pointer-events-none opacity-40"
                : "hover:bg-slate-100"
            }`}
          >
            Next &rarr;
          </Link>
        </div>
      )}
    </div>
  );
}
