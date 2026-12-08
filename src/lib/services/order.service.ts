import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import {
  canTransitionOrderStatus,
  type OrderActorRole,
  type OrderStatus,
  STOCK_RESTORING_STATUSES,
} from "@/lib/order-status";
import type { ShippingAddressValues } from "@/lib/validations/checkout.schema";
import CartModel from "@/models/Cart";
import OrderModel, {
  type IOrderItem,
  type IOrderStatusHistory,
  type IShippingAddress,
} from "@/models/Order";
import ProductModel, { type IProductVariant } from "@/models/Product";
import RevenueEntryModel from "@/models/RevenueEntry";
import "@/models/User";

export interface OrderItemDTO {
  productId: string;
  name: string;
  image: string;
  price: number;
  variant: string;
  quantity: number;
}

export interface OrderStatusHistoryDTO {
  status: OrderStatus;
  changedBy: string;
  role: "USER" | "ADMIN";
  note: string;
  changedAt: string;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  userId: string;
  customerName?: string;
  customerEmail?: string;
  items: OrderItemDTO[];
  shippingAddress: IShippingAddress;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: "COD";
  status: OrderStatus;
  statusHistory: OrderStatusHistoryDTO[];
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface RawPopulatedUser {
  _id?: unknown;
  name?: string;
  email?: string;
}

interface RawOrderDoc {
  _id: mongoose.Types.ObjectId;
  orderNumber: string;
  user: unknown;
  items: IOrderItem[];
  shippingAddress: IShippingAddress;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: "COD";
  status: OrderStatus;
  statusHistory: IOrderStatusHistory[];
  deliveredAt?: Date | string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export function calculateShippingFee(subtotal: number): number {
  if (subtotal <= 0 || subtotal >= 100) return 0;
  return 10;
}

function serializeOrder(doc: RawOrderDoc): OrderDTO {
  const userObj =
    doc.user && typeof doc.user === "object" && "email" in doc.user
      ? (doc.user as RawPopulatedUser)
      : null;

  return {
    id: String(doc._id),
    orderNumber: doc.orderNumber,
    userId: userObj?._id ? String(userObj._id) : String(doc.user),
    customerName: userObj?.name,
    customerEmail: userObj?.email,
    items: (doc.items ?? []).map((item) => ({
      productId: String(item.product),
      name: item.name,
      image: item.image,
      price: Number(item.price) || 0,
      variant: item.variant,
      quantity: Number(item.quantity) || 1,
    })),
    shippingAddress: {
      fullName: doc.shippingAddress.fullName,
      phone: doc.shippingAddress.phone,
      addressLine: doc.shippingAddress.addressLine,
      city: doc.shippingAddress.city,
      state: doc.shippingAddress.state,
      pincode: doc.shippingAddress.pincode,
    },
    subtotal: Number(doc.subtotal) || 0,
    shippingFee: Number(doc.shippingFee) || 0,
    total: Number(doc.total) || 0,
    paymentMethod: "COD",
    status: doc.status,
    statusHistory: (doc.statusHistory ?? []).map((entry) => ({
      status: entry.status,
      changedBy: String(entry.changedBy),
      role: entry.role,
      note: entry.note || "",
      changedAt: entry.changedAt
        ? new Date(entry.changedAt).toISOString()
        : new Date().toISOString(),
    })),
    deliveredAt: doc.deliveredAt
      ? new Date(doc.deliveredAt).toISOString()
      : undefined,
    createdAt: doc.createdAt
      ? new Date(doc.createdAt).toISOString()
      : new Date().toISOString(),
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt).toISOString()
      : new Date().toISOString(),
  };
}

/**
 * Place a COD order from the authenticated user's MongoDB cart.
 * Computes all prices/totals on the server, verifies & decrements stock atomically, and clears cart.
 */
export async function placeOrderFromUserCart(
  userId: string,
  shippingAddress: ShippingAddressValues
): Promise<
  | { ok: true; status: 201; order: OrderDTO }
  | { ok: false; status: 400 | 409; message: string }
> {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return { ok: false, status: 400, message: "Invalid user session." };
  }

  await connectToDatabase();

  const cart = await CartModel.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    return {
      ok: false,
      status: 400,
      message: "Your cart is empty. Add items before placing an order.",
    };
  }

  const productIds = cart.items.map((i) => i.product);
  const products = await ProductModel.find({
    _id: { $in: productIds },
  }).lean<
    {
      _id: mongoose.Types.ObjectId;
      name: string;
      price: number;
      stock: number;
      images?: string[];
      variants?: IProductVariant[];
      isActive?: boolean;
    }[]
  >();

  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const orderItems: IOrderItem[] = [];
  for (const cartItem of cart.items) {
    const product = productMap.get(String(cartItem.product));
    if (!product || product.isActive === false) {
      return {
        ok: false,
        status: 409,
        message: "One or more items in your cart are no longer available.",
      };
    }

    const matchedVariant = product.variants?.find(
      (v) => v.label === cartItem.variant
    );
    const unitPrice = Math.max(
      0,
      Number(product.price) + (Number(matchedVariant?.priceDelta) || 0)
    );

    if (product.stock < cartItem.quantity) {
      return {
        ok: false,
        status: 409,
        message: `Insufficient stock for "${product.name}". Only ${product.stock} left.`,
      };
    }

    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images?.[0] || "/images/smartphone.svg",
      price: unitPrice,
      variant: cartItem.variant || "Standard",
      quantity: cartItem.quantity,
    });
  }

  // Atomically decrement stock item by item; roll back on conflict
  const decremented: { productId: mongoose.Types.ObjectId; quantity: number }[] = [];
  for (const item of orderItems) {
    const updated = await ProductModel.findOneAndUpdate(
      {
        _id: item.product,
        isActive: { $ne: false },
        stock: { $gte: item.quantity },
      },
      { $inc: { stock: -item.quantity } },
      { new: true }
    );

    if (!updated) {
      // Roll back already-decremented items
      for (const prev of decremented) {
        await ProductModel.updateOne(
          { _id: prev.productId },
          { $inc: { stock: prev.quantity } }
        );
      }
      return {
        ok: false,
        status: 409,
        message: `"${item.name}" ran out of sufficient stock while placing your order.`,
      };
    }

    decremented.push({ productId: item.product, quantity: item.quantity });
  }

  const subtotal = Number(
    orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = Number((subtotal + shippingFee).toFixed(2));
  const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}-${Math.floor(
    100 + Math.random() * 900
  )}`;

  const created = await OrderModel.create({
    orderNumber,
    user: new mongoose.Types.ObjectId(userId),
    items: orderItems,
    shippingAddress,
    subtotal,
    shippingFee,
    total,
    paymentMethod: "COD",
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: new mongoose.Types.ObjectId(userId),
        role: "USER",
        note: "Order placed (Cash on Delivery)",
        changedAt: new Date(),
      },
    ],
  });

  await CartModel.findOneAndUpdate(
    { user: userId },
    { $set: { items: [] } },
    { upsert: true }
  );

  return {
    ok: true,
    status: 201,
    order: serializeOrder(created.toObject() as RawOrderDoc),
  };
}

/**
 * List orders owned by the specified user with optional filter group or status.
 */
export async function listUserOrders(
  userId: string,
  filterKey?: string
): Promise<OrderDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return [];
  await connectToDatabase();

  const query: Record<string, unknown> = { user: userId };

  if (filterKey === "active") {
    query.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
  } else if (filterKey === "delivered") {
    query.status = "DELIVERED";
  } else if (filterKey === "cancelled") {
    query.status = { $in: ["CANCELLED", "REJECTED"] };
  } else if (filterKey === "returns") {
    query.status = { $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"] };
  } else if (filterKey && filterKey !== "all") {
    query.status = filterKey.toUpperCase();
  }

  const docs = await OrderModel.find(query)
    .sort({ createdAt: -1 })
    .lean<RawOrderDoc[]>();

  return docs.map(serializeOrder);
}

/**
 * Admin: List all orders with status filter, customer email / orderNumber search, and pagination.
 */
export async function listAllOrders(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
} = {}): Promise<{
  orders: OrderDTO[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}> {
  await connectToDatabase();

  const filter: Record<string, unknown> = {};
  if (params.status && params.status !== "ALL") {
    filter.status = params.status.toUpperCase();
  }

  const page = Math.max(1, params.page || 1);
  const limit = Math.min(100, Math.max(1, params.limit || 20));
  const skip = (page - 1) * limit;

  if (params.search && params.search.trim()) {
    const escaped = params.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    const matchingUsers = await mongoose.models.User?.find(
      { $or: [{ email: regex }, { name: regex }] },
      { _id: 1 }
    ).lean<{ _id: mongoose.Types.ObjectId }[]>();

    const userIds = (matchingUsers ?? []).map((u) => u._id);
    filter.$or = [{ orderNumber: regex }, ...(userIds.length > 0 ? [{ user: { $in: userIds } }] : [])];
  }

  const [docs, total] = await Promise.all([
    OrderModel.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean<RawOrderDoc[]>(),
    OrderModel.countDocuments(filter),
  ]);

  return {
    orders: docs.map(serializeOrder),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

/**
 * Retrieve a single order by ID, enforcing ownership for non-admin users.
 */
export async function getOrderByIdForActor(
  orderId: string,
  actor: { id: string; role: OrderActorRole }
): Promise<{ status: 200; order: OrderDTO } | { status: 403 | 404 }> {
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return { status: 404 };
  }

  await connectToDatabase();
  const doc = await OrderModel.findById(orderId)
    .populate("user", "name email")
    .lean<RawOrderDoc | null>();

  if (!doc) {
    return { status: 404 };
  }

  const order = serializeOrder(doc);
  if (actor.role !== "ADMIN" && order.userId !== actor.id) {
    return { status: 403 };
  }

  return { status: 200, order };
}

/**
 * Transition an order's status using the shared state machine, atomic conditional update,
 * stock restoration, and RevenueEntry ledger recording.
 */
export async function transitionOrderStatus(params: {
  orderId: string;
  targetStatus: OrderStatus;
  actorId: string;
  actorRole: OrderActorRole;
  note?: string;
}): Promise<
  | { ok: true; status: 200; order: OrderDTO }
  | { ok: false; status: 400 | 403 | 404 | 409; message: string }
> {
  const { orderId, targetStatus, actorId, actorRole, note = "" } = params;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return { ok: false, status: 404, message: "Order not found." };
  }

  await connectToDatabase();

  const existing = await OrderModel.findById(orderId);
  if (!existing) {
    return { ok: false, status: 404, message: "Order not found." };
  }

  if (actorRole !== "ADMIN" && String(existing.user) !== actorId) {
    return { ok: false, status: 403, message: "You do not have access to this order." };
  }

  const check = canTransitionOrderStatus({
    from: existing.status,
    to: targetStatus,
    role: actorRole,
    deliveredAt: existing.deliveredAt,
    note,
  });

  if (!check.allowed) {
    return {
      ok: false,
      status: 409,
      message: check.error || "Invalid order status transition.",
    };
  }

  const now = new Date();
  const setFields: Record<string, unknown> = {
    status: targetStatus,
  };
  if (targetStatus === "DELIVERED") {
    setFields.deliveredAt = now;
  }

  const historyEntry: IOrderStatusHistory = {
    status: targetStatus,
    changedBy: new mongoose.Types.ObjectId(actorId),
    role: actorRole,
    note: note.trim() || `Status updated to ${targetStatus}`,
    changedAt: now,
  };

  // Atomic conditional update prevents concurrent duplicate transitions
  const updated = await OrderModel.findOneAndUpdate(
    { _id: existing._id, status: existing.status },
    {
      $set: setFields,
      $push: { statusHistory: historyEntry },
    },
    { new: true }
  )
    .populate("user", "name email")
    .lean<RawOrderDoc | null>();

  if (!updated) {
    return {
      ok: false,
      status: 409,
      message: "Order status changed concurrently. Please refresh and try again.",
    };
  }

  // Restore product stock on CANCELLED, REJECTED, or RETURNED
  if (STOCK_RESTORING_STATUSES.has(targetStatus)) {
    for (const item of updated.items) {
      await ProductModel.updateOne(
        { _id: item.product },
        { $inc: { stock: item.quantity } }
      );
    }
  }

  // Record Cash on Delivery revenue ledger entry
  if (targetStatus === "DELIVERED") {
    await RevenueEntryModel.create({
      order: updated._id,
      type: "SALE",
      amount: updated.total,
      createdAt: now,
    });
  } else if (targetStatus === "RETURNED") {
    await RevenueEntryModel.create({
      order: updated._id,
      type: "REFUND",
      amount: -Math.abs(updated.total),
      createdAt: now,
    });
  }

  return {
    ok: true,
    status: 200,
    order: serializeOrder(updated),
  };
}
