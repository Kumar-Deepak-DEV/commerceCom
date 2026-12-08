"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireActionAdmin, requireActionUser } from "@/lib/auth-helpers";
import type { OrderStatus } from "@/lib/order-status";
import {
  placeOrderFromUserCart,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import {
  shippingAddressSchema,
  type ShippingAddressValues,
} from "@/lib/validations/checkout.schema";
import { orderTransitionSchema } from "@/lib/validations/order.schema";

export interface CheckoutActionState {
  success: boolean;
  message: string;
  fieldErrors?: Partial<Record<keyof ShippingAddressValues, string[]>>;
  values?: Partial<ShippingAddressValues>;
}

export interface OrderTransitionActionState {
  success: boolean;
  message: string;
}

function revalidateOrderRelatedPaths(orderId?: string) {
  revalidatePath("/products");
  revalidatePath("/orders");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  if (orderId) {
    revalidatePath(`/orders/${orderId}`);
    revalidatePath(`/admin/orders/${orderId}`);
  }
  revalidateTag("products", { expire: 0 });
}

/**
 * Server Action: Place a Cash on Delivery order from the user's MongoDB cart.
 */
export async function placeOrderAction(
  _prevState: CheckoutActionState,
  formData: FormData
): Promise<CheckoutActionState> {
  const str = (key: keyof ShippingAddressValues) => {
    const val = formData.get(key);
    return typeof val === "string" ? val : "";
  };

  const rawValues: ShippingAddressValues = {
    fullName: str("fullName"),
    phone: str("phone"),
    addressLine: str("addressLine"),
    city: str("city"),
    state: str("state"),
    pincode: str("pincode"),
  };

  const auth = await requireActionUser();
  if (!auth.ok || !auth.user) {
    return {
      success: false,
      message: auth.message,
      values: rawValues,
    };
  }

  const parsed = shippingAddressSchema.safeParse(rawValues);
  if (!parsed.success) {
    const fieldErrors: CheckoutActionState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof ShippingAddressValues | undefined;
      if (key) {
        fieldErrors[key] ??= [];
        fieldErrors[key].push(issue.message);
      }
    }
    return {
      success: false,
      message: "Please fix the shipping address errors below.",
      fieldErrors,
      values: rawValues,
    };
  }

  let createdOrderId: string | null = null;

  try {
    const result = await placeOrderFromUserCart(auth.user.id, parsed.data);
    if (!result.ok) {
      return {
        success: false,
        message: result.message,
        values: rawValues,
      };
    }

    createdOrderId = result.order.id;
    revalidateOrderRelatedPaths(createdOrderId);
  } catch (error) {
    console.error("placeOrderAction failed:", error);
    return {
      success: false,
      message: "Unable to place your order right now. Please try again.",
      values: rawValues,
    };
  }

  redirect(`/orders/${createdOrderId}/success`);
}

/**
 * Server Action: User order transition (Cancel Order or Request Return).
 */
export async function userOrderTransitionAction(
  orderId: string,
  _prevState: OrderTransitionActionState,
  formData: FormData
): Promise<OrderTransitionActionState> {
  const auth = await requireActionUser();
  if (!auth.ok || !auth.user) {
    return { success: false, message: auth.message };
  }

  const parsed = orderTransitionSchema.safeParse({
    targetStatus: formData.get("targetStatus"),
    note: formData.get("note") ?? "",
  });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message || "Invalid order update request.",
    };
  }

  try {
    const result = await transitionOrderStatus({
      orderId,
      targetStatus: parsed.data.targetStatus as OrderStatus,
      actorId: auth.user.id,
      actorRole: "USER",
      note: parsed.data.note,
    });

    if (!result.ok) {
      return { success: false, message: result.message };
    }

    revalidateOrderRelatedPaths(orderId);
    return {
      success: true,
      message: `Order updated to ${result.order.status}.`,
    };
  } catch (error) {
    console.error("userOrderTransitionAction failed:", error);
    return {
      success: false,
      message: "Unable to update order right now. Please try again.",
    };
  }
}

/**
 * Server Action: Admin order status transition using the shared state machine.
 */
export async function adminOrderTransitionAction(
  orderId: string,
  _prevState: OrderTransitionActionState,
  formData: FormData
): Promise<OrderTransitionActionState> {
  const auth = await requireActionAdmin();
  if (!auth.ok || !auth.user) {
    return { success: false, message: auth.message };
  }

  const parsed = orderTransitionSchema.safeParse({
    targetStatus: formData.get("targetStatus"),
    note: formData.get("note") ?? "",
  });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message || "Invalid order status transition.",
    };
  }

  try {
    const result = await transitionOrderStatus({
      orderId,
      targetStatus: parsed.data.targetStatus as OrderStatus,
      actorId: auth.user.id,
      actorRole: "ADMIN",
      note: parsed.data.note,
    });

    if (!result.ok) {
      return { success: false, message: result.message };
    }

    revalidateOrderRelatedPaths(orderId);
    return {
      success: true,
      message: `Order status changed to ${result.order.status}.`,
    };
  } catch (error) {
    console.error("adminOrderTransitionAction failed:", error);
    return {
      success: false,
      message: "Unable to update order status right now.",
    };
  }
}
