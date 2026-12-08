import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import UserOrderActionsClient from "@/components/orders/UserOrderActionsClient";
import { requireUser } from "@/lib/auth-helpers";
import {
  getAllowedTransitionRules,
  STATUS_BADGE_CLASSES,
  STATUS_LABELS,
} from "@/lib/order-status";
import { getOrderByIdForActor } from "@/lib/services/order.service";

export const dynamic = "force-dynamic";

export default async function OrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, user] = await Promise.all([params, requireUser("/orders")]);

  const result = await getOrderByIdForActor(id, {
    id: user.id,
    role: user.role,
  });

  if (result.status !== 200) {
    notFound();
  }

  const order = result.order;
  const allowedRules = getAllowedTransitionRules(
    order.status,
    "USER",
    order.deliveredAt
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            Order Details &bull; {order.paymentMethod}
          </p>
          <h1 className="mt-2 font-mono text-2xl font-bold tracking-tight">
            {order.orderNumber}
          </h1>
          <p className="mt-1 text-xs text-zinc-500">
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
            href="/orders"
            className="rounded-lg border border-zinc-300 px-3.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            &larr; All Orders
          </Link>
        </div>
      </div>

      <UserOrderActionsClient orderId={order.id} allowedRules={allowedRules} />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-base font-semibold">Shipping Address</h2>
          <div className="mt-3 space-y-1 text-sm text-zinc-600 dark:text-zinc-400">
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">
              {order.shippingAddress.fullName}
            </p>
            <p>{order.shippingAddress.addressLine}</p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.pincode}
            </p>
            <p>Phone: {order.shippingAddress.phone}</p>
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-base font-semibold">Order Totals</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-zinc-500">Subtotal</dt>
              <dd className="font-mono">${order.subtotal}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500">Shipping Fee</dt>
              <dd className="font-mono">${order.shippingFee}</dd>
            </div>
            <div className="flex justify-between border-t border-zinc-200 pt-2 text-base font-bold dark:border-zinc-800">
              <dt>Total (Cash on Delivery)</dt>
              <dd className="font-mono">${order.total}</dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-semibold">Items Ordered</h2>
        <div className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
          {order.items.map((item, idx) => (
            <div
              key={`${item.productId}-${idx}`}
              className="flex flex-wrap items-center justify-between gap-4 py-3"
            >
              <div className="flex items-center gap-3">
                <Image
                  src={item.image}
                  alt={item.name}
                  width={56}
                  height={56}
                  unoptimized
                  className="h-14 w-14 rounded-lg object-cover"
                />
                <div>
                  <Link
                    href={`/products/${item.productId}`}
                    className="font-semibold hover:underline"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-zinc-500">
                    {item.variant} &bull; Qty: {item.quantity}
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

      <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-semibold">Status Timeline</h2>
        <ol className="mt-4 space-y-3 border-l-2 border-zinc-200 pl-4 dark:border-zinc-700">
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
                <span className="text-xs text-zinc-500">
                  by {entry.role} &bull;{" "}
                  {new Date(entry.changedAt).toLocaleString()}
                </span>
              </div>
              {entry.note && (
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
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
