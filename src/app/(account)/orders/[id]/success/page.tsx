import Link from "next/link";
import { notFound } from "next/navigation";
import ClearCartOnSuccess from "@/components/orders/ClearCartOnSuccess";
import { requireUser } from "@/lib/auth-helpers";
import { STATUS_BADGE_CLASSES, STATUS_LABELS } from "@/lib/order-status";
import { getOrderByIdForActor } from "@/lib/services/order.service";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, user] = await Promise.all([
    params,
    requireUser("/orders"),
  ]);

  const result = await getOrderByIdForActor(id, {
    id: user.id,
    role: user.role,
  });

  if (result.status !== 200) {
    notFound();
  }

  const order = result.order;

  return (
    <div className="space-y-6 rounded-2xl border border-emerald-200 bg-white p-8 shadow-sm dark:border-emerald-900/60 dark:bg-zinc-900">
      <ClearCartOnSuccess />

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-5 dark:border-zinc-800">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Order Placed Successfully
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Thank you for your order!
          </h1>
          <p className="mt-1 font-mono text-sm text-zinc-600 dark:text-zinc-400">
            Order Number: <strong>{order.orderNumber}</strong>
          </p>
        </div>

        <span
          className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
            STATUS_BADGE_CLASSES[order.status]
          }`}
        >
          {STATUS_LABELS[order.status]}
        </span>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <h2 className="text-sm font-semibold">Shipping To</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {order.shippingAddress.fullName}
            <br />
            {order.shippingAddress.addressLine}
            <br />
            {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
            {order.shippingAddress.pincode}
            <br />
            Phone: {order.shippingAddress.phone}
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold">Payment Summary</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Method: Cash on Delivery (COD)
            <br />
            Subtotal: ${order.subtotal}
            <br />
            Shipping: ${order.shippingFee}
            <br />
            <strong className="text-zinc-900 dark:text-zinc-100">
              Total Due on Delivery: ${order.total}
            </strong>
          </p>
        </div>
      </div>

      <div className="space-y-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <h2 className="text-sm font-semibold">Items</h2>
        {order.items.map((item, idx) => (
          <div
            key={`${item.productId}-${idx}`}
            className="flex items-center justify-between text-sm"
          >
            <span>
              {item.name} ({item.variant}) &times; {item.quantity}
            </span>
            <span className="font-mono font-semibold">
              ${Number((item.price * item.quantity).toFixed(2))}
            </span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <Link
          href={`/orders/${order.id}`}
          className="rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900"
        >
          View Order
        </Link>
        <Link
          href="/products"
          className="rounded-lg border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
