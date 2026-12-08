import { Suspense } from "react";
import Link from "next/link";
import AdminDashboardRevenue from "@/components/admin/AdminDashboardRevenue";
import { STATUS_BADGE_CLASSES, STATUS_LABELS } from "@/lib/order-status";
import { getAdminDashboardStats } from "@/lib/services/stats.service";

export const dynamic = "force-dynamic";

async function AdminStatsContent() {
  const stats = await getAdminDashboardStats();

  const orderCards = [
    { label: "Total Orders", value: stats.orders.total, href: "/admin/orders?status=ALL" },
    { label: "Pending", value: stats.orders.pending, href: "/admin/orders?status=PENDING" },
    {
      label: "In Progress (Confirmed / Shipped)",
      value: stats.orders.inProgress,
      href: "/admin/orders?status=CONFIRMED",
    },
    { label: "Delivered", value: stats.orders.delivered, href: "/admin/orders?status=DELIVERED" },
    {
      label: "Cancelled / Rejected",
      value: stats.orders.cancelledOrRejected,
      href: "/admin/orders?status=CANCELLED",
    },
    {
      label: "Return Requests",
      value: stats.orders.returnRequested,
      href: "/admin/orders?status=RETURN_REQUESTED",
    },
  ] as const;

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {orderCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-950"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {card.label}
            </p>
            <p className="mt-2 font-mono text-2xl font-bold">{card.value}</p>
          </Link>
        ))}
      </div>

      <AdminDashboardRevenue revenue={stats.revenue} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Active Store Products
          </p>
          <p className="mt-2 font-mono text-2xl font-bold">
            {stats.catalog.totalProducts}
          </p>
          <Link
            href="/admin/products"
            className="mt-2 inline-block text-xs font-medium text-indigo-600 underline"
          >
            Manage Products &rarr;
          </Link>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Registered Customers
          </p>
          <p className="mt-2 font-mono text-2xl font-bold">
            {stats.catalog.totalCustomers}
          </p>
          <Link
            href="/admin/users"
            className="mt-2 inline-block text-xs font-medium text-indigo-600 underline"
          >
            View Users &rarr;
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
            <h2 className="text-base font-semibold">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="text-xs font-medium text-indigo-600 underline"
            >
              View All &rarr;
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No orders yet.</p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100 text-xs dark:divide-slate-800">
              {stats.recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <div>
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-mono font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      {order.orderNumber}
                    </Link>
                    <p className="text-slate-500">
                      {order.customerName || order.customerEmail || "Customer"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        STATUS_BADGE_CLASSES[order.status]
                      }`}
                    >
                      {STATUS_LABELS[order.status]}
                    </span>
                    <span className="font-mono font-bold">${order.total}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
            <h2 className="text-base font-semibold">Low-Stock Products (&le; 5)</h2>
            <Link
              href="/admin/products"
              className="text-xs font-medium text-indigo-600 underline"
            >
              Inventory &rarr;
            </Link>
          </div>
          {stats.lowStockProducts.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              All active products are sufficiently stocked.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100 text-xs dark:divide-slate-800">
              {stats.lowStockProducts.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 py-2.5"
                >
                  <div>
                    <Link
                      href={`/admin/products/${item.id}/edit`}
                      className="font-semibold hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="text-slate-500">
                      {item.category} &bull; ${item.price}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono font-semibold ${
                      item.stock === 0
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {item.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Live MongoDB aggregations for orders, Cash on Delivery revenue ledger, and
          inventory alerts.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="h-32 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
            <div className="h-32 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
            <div className="h-32 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
          </div>
        }
      >
        <AdminStatsContent />
      </Suspense>
    </div>
  );
}
