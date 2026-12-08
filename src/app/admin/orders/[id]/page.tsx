import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdminOrderActionsClient from "@/components/admin/AdminOrderActionsClient";
import { requireAdminPage } from "@/lib/auth-helpers";
import {
  getAllowedTransitionRules,
  STATUS_BADGE_CLASSES,
  STATUS_LABELS,
} from "@/lib/order-status";
import { getOrderByIdForActor } from "@/lib/services/order.service";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, authResult] = await Promise.all([
    params,
    requireAdminPage("/admin/orders"),
  ]);

  if (!authResult.authorized) {
    notFound();
  }

  const result = await getOrderByIdForActor(id, {
    id: authResult.user.id,
    role: "ADMIN",
  });

  if (result.status !== 200) {
    notFound();
  }

  const order = result.order;
  const allowedRules = getAllowedTransitionRules(
    order.status,
    "ADMIN",
    order.deliveredAt
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
            Admin Order Detail &bull; {order.paymentMethod}
          </p>
          <h1 className="mt-1 font-mono text-2xl font-bold">{order.orderNumber}</h1>
          <p className="mt-1 text-xs text-slate-500">
            Placed on {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              STATUS_BADGE_CLASSES[order.status]
            }`}
          >
            {STATUS_LABELS[order.status]}
          </span>
          <Link
            href="/admin/orders"
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200"
          >
            &larr; Orders
          </Link>
        </div>
      </div>

      <AdminOrderActionsClient orderId={order.id} allowedRules={allowedRules} />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <h2 className="text-base font-semibold">Customer &amp; Shipping</h2>
          <div className="mt-3 space-y-1 text-sm text-slate-600 dark:text-slate-400">
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              {order.customerName || order.shippingAddress.fullName}
            </p>
            <p>{order.customerEmail || "No email"}</p>
            <p className="pt-2">{order.shippingAddress.addressLine}</p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.pincode}
            </p>
            <p>Phone: {order.shippingAddress.phone}</p>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <h2 className="text-base font-semibold">Payment Summary</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Subtotal</dt>
              <dd className="font-mono">${order.subtotal}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Shipping Fee</dt>
              <dd className="font-mono">${order.shippingFee}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold dark:border-slate-800">
              <dt>Total (COD)</dt>
              <dd className="font-mono">${order.total}</dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <h2 className="text-base font-semibold">Order Items</h2>
        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {order.items.map((item, idx) => (
            <div
              key={`${item.productId}-${idx}`}
              className="flex flex-wrap items-center justify-between gap-4 py-3"
            >
              <div className="flex items-center gap-3">
                <Image
                  src={item.image}
                  alt={item.name}
                  width={48}
                  height={48}
                  unoptimized
                  className="h-12 w-12 rounded-lg object-cover"
                />
                <div>
                  <Link
                    href={`/admin/products/${item.productId}/edit`}
                    className="font-semibold hover:underline"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-slate-500">
                    {item.variant} &bull; ${item.price} &times; {item.quantity}
                  </p>
                </div>
              </div>
              <span className="font-mono text-sm font-semibold">
                ${Number((item.price * item.quantity).toFixed(2))}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <h2 className="text-base font-semibold">Status History</h2>
        <ol className="mt-4 space-y-3 border-l-2 border-slate-200 pl-4 dark:border-slate-700">
          {order.statusHistory.map((entry, idx) => (
            <li key={`${entry.status}-${idx}`} className="text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    STATUS_BADGE_CLASSES[entry.status]
                  }`}
                >
                  {STATUS_LABELS[entry.status]}
                </span>
                <span className="text-xs text-slate-500">
                  by {entry.role} &bull;{" "}
                  {new Date(entry.changedAt).toLocaleString()}
                </span>
              </div>
              {entry.note && (
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  {entry.note}
                </p>
              )}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
