"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import Link from "next/link";
import { startTransition, useActionState } from "react";
import { useForm } from "react-hook-form";
import {
  type CheckoutActionState,
  placeOrderAction,
} from "@/actions/order.actions";
import type { SyncedCartItem } from "@/lib/services/cart.service";
import { useCartStore } from "@/lib/stores/cart.store";
import {
  shippingAddressSchema,
  type ShippingAddressValues,
} from "@/lib/validations/checkout.schema";

interface CheckoutFormClientProps {
  defaultName: string;
  serverItems: SyncedCartItem[];
}

const initialCheckoutState: CheckoutActionState = {
  success: false,
  message: "",
};

/**
 * Checkout form built with React Hook Form + Zod and backed by the placeOrderAction Server Action.
 */
export default function CheckoutFormClient({
  defaultName,
  serverItems,
}: CheckoutFormClientProps) {
  const localItems = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);

  const [state, formAction, isPending] = useActionState(
    placeOrderAction,
    initialCheckoutState
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ShippingAddressValues>({
    resolver: zodResolver(shippingAddressSchema),
    mode: "onTouched",
    defaultValues: {
      fullName: state.values?.fullName ?? defaultName,
      phone: state.values?.phone ?? "",
      addressLine: state.values?.addressLine ?? "",
      city: state.values?.city ?? "",
      state: state.values?.state ?? "",
      pincode: state.values?.pincode ?? "",
    },
  });

  if (serverItems.length === 0 && (!hasHydrated || localItems.length > 0)) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
        Syncing your cart with your account...
      </div>
    );
  }

  if (serverItems.length === 0) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold">Your cart is empty</h2>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          href="/products"
          className="mt-4 inline-block rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const subtotal = Number(
    serverItems.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
  );
  const shippingFee = subtotal >= 100 || subtotal === 0 ? 0 : 10;
  const total = Number((subtotal + shippingFee).toFixed(2));
  const busy = isPending || isSubmitting;

  const getFieldError = (field: keyof ShippingAddressValues) =>
    errors[field]?.message ?? state.fieldErrors?.[field]?.[0];

  const onValidSubmit = (data: ShippingAddressValues) => {
    if (isPending) return;
    const formData = new FormData();
    formData.set("fullName", data.fullName);
    formData.set("phone", data.phone);
    formData.set("addressLine", data.addressLine);
    formData.set("city", data.city);
    formData.set("state", data.state);
    formData.set("pincode", data.pincode);

    startTransition(() => {
      formAction(formData);
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <form
        onSubmit={handleSubmit(onValidSubmit)}
        noValidate
        className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-6 lg:col-span-2 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <h2 className="text-lg font-semibold">Shipping Address</h2>
          <p className="mt-1 text-xs text-zinc-500">
            Payment Method: <strong>Cash on Delivery (COD)</strong>
          </p>
        </div>

        {state.message && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {state.message}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="checkout-fullName"
              className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
            >
              Full Name <span className="text-red-600">*</span>
            </label>
            <input
              id="checkout-fullName"
              type="text"
              required
              aria-invalid={Boolean(getFieldError("fullName"))}
              aria-describedby={
                getFieldError("fullName") ? "checkout-fullName-error" : undefined
              }
              {...register("fullName")}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            {getFieldError("fullName") && (
              <p id="checkout-fullName-error" role="alert" className="mt-1 text-xs text-red-600">
                {getFieldError("fullName")}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-phone"
              className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
            >
              Phone Number <span className="text-red-600">*</span>
            </label>
            <input
              id="checkout-phone"
              type="tel"
              required
              placeholder="9876543210"
              aria-invalid={Boolean(getFieldError("phone"))}
              aria-describedby={
                getFieldError("phone") ? "checkout-phone-error" : undefined
              }
              {...register("phone")}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            {getFieldError("phone") && (
              <p id="checkout-phone-error" role="alert" className="mt-1 text-xs text-red-600">
                {getFieldError("phone")}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="checkout-addressLine"
              className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
            >
              Address Line <span className="text-red-600">*</span>
            </label>
            <input
              id="checkout-addressLine"
              type="text"
              required
              placeholder="House/Flat No., Street, Landmark"
              aria-invalid={Boolean(getFieldError("addressLine"))}
              aria-describedby={
                getFieldError("addressLine") ? "checkout-addressLine-error" : undefined
              }
              {...register("addressLine")}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            {getFieldError("addressLine") && (
              <p
                id="checkout-addressLine-error"
                role="alert"
                className="mt-1 text-xs text-red-600"
              >
                {getFieldError("addressLine")}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-city"
              className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
            >
              City <span className="text-red-600">*</span>
            </label>
            <input
              id="checkout-city"
              type="text"
              required
              aria-invalid={Boolean(getFieldError("city"))}
              aria-describedby={
                getFieldError("city") ? "checkout-city-error" : undefined
              }
              {...register("city")}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            {getFieldError("city") && (
              <p id="checkout-city-error" role="alert" className="mt-1 text-xs text-red-600">
                {getFieldError("city")}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-state"
              className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
            >
              State <span className="text-red-600">*</span>
            </label>
            <input
              id="checkout-state"
              type="text"
              required
              aria-invalid={Boolean(getFieldError("state"))}
              aria-describedby={
                getFieldError("state") ? "checkout-state-error" : undefined
              }
              {...register("state")}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            {getFieldError("state") && (
              <p id="checkout-state-error" role="alert" className="mt-1 text-xs text-red-600">
                {getFieldError("state")}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-pincode"
              className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
            >
              Pincode / Postal Code <span className="text-red-600">*</span>
            </label>
            <input
              id="checkout-pincode"
              type="text"
              required
              aria-invalid={Boolean(getFieldError("pincode"))}
              aria-describedby={
                getFieldError("pincode") ? "checkout-pincode-error" : undefined
              }
              {...register("pincode")}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            {getFieldError("pincode") && (
              <p id="checkout-pincode-error" role="alert" className="mt-1 text-xs text-red-600">
                {getFieldError("pincode")}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <Link
            href="/cart"
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            &larr; Back to Cart
          </Link>

          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            {busy ? "Placing Order..." : `Place COD Order — $${total}`}
          </button>
        </div>
      </form>

      <aside className="h-fit space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold">Order Summary</h2>
        <div className="space-y-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          {serverItems.map((item) => (
            <div
              key={`${item.productId}::${item.variant}`}
              className="flex items-center gap-3 text-xs"
            >
              <Image
                src={item.image}
                alt={item.name}
                width={48}
                height={48}
                unoptimized
                className="h-11 w-11 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
                  {item.name}
                </p>
                <p className="text-zinc-500">
                  {item.variant} &times; {item.quantity}
                </p>
              </div>
              <span className="font-mono font-semibold">
                ${Number((item.price * item.quantity).toFixed(2))}
              </span>
            </div>
          ))}
        </div>

        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-zinc-600 dark:text-zinc-400">Subtotal</dt>
            <dd className="font-mono font-medium">${subtotal}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-600 dark:text-zinc-400">Shipping Fee</dt>
            <dd className="font-mono font-medium">${shippingFee}</dd>
          </div>
          <div className="flex justify-between border-t border-zinc-200 pt-3 text-base font-bold dark:border-zinc-800">
            <dt>Total (COD)</dt>
            <dd className="font-mono">${total}</dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}
