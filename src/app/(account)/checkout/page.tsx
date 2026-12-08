import CheckoutFormClient from "@/components/checkout/CheckoutFormClient";
import { requireUser } from "@/lib/auth-helpers";
import { getCartForUser } from "@/lib/services/cart.service";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const serverItems = await getCartForUser(user.id);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Checkout &bull; Cash on Delivery
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          Complete Your Order
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Totals and product availability are verified on the server before creating
          your order.
        </p>
      </div>

      <CheckoutFormClient defaultName={user.name} serverItems={serverItems} />
    </div>
  );
}
