export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type OrderActorRole = "USER" | "ADMIN";

export const RETURN_WINDOW_DAYS = 7;

export interface TransitionRule {
  to: OrderStatus;
  allowedRoles: OrderActorRole[];
  requiresReason: boolean;
  requiresReturnWindow?: boolean;
  label: string;
  confirmPrompt: string;
  tone: "primary" | "success" | "danger" | "warning";
}

/**
 * Single shared order status transition map used by both server enforcement and UI controls.
 */
export const ORDER_TRANSITIONS: Record<OrderStatus, TransitionRule[]> = {
  PENDING: [
    {
      to: "CONFIRMED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Confirm Order",
      confirmPrompt: "Confirm this order for fulfillment?",
      tone: "primary",
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Order",
      confirmPrompt: "Reject this order and restore product stock?",
      tone: "danger",
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      requiresReason: true,
      label: "Cancel Order",
      confirmPrompt: "Cancel this order and restore product stock?",
      tone: "danger",
    },
  ],
  CONFIRMED: [
    {
      to: "SHIPPED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Mark Shipped",
      confirmPrompt: "Mark this order as shipped to courier?",
      tone: "primary",
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Order",
      confirmPrompt: "Reject this confirmed order and restore stock?",
      tone: "danger",
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      requiresReason: true,
      label: "Cancel Order",
      confirmPrompt: "Cancel this confirmed order and restore stock?",
      tone: "danger",
    },
  ],
  SHIPPED: [
    {
      to: "DELIVERED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Mark Delivered",
      confirmPrompt: "Mark this order as delivered and record Cash on Delivery sale revenue?",
      tone: "success",
    },
  ],
  DELIVERED: [
    {
      to: "RETURN_REQUESTED",
      allowedRoles: ["USER"],
      requiresReason: true,
      requiresReturnWindow: true,
      label: "Request Return",
      confirmPrompt: "Submit a return request for this delivered order?",
      tone: "warning",
    },
  ],
  RETURN_REQUESTED: [
    {
      to: "RETURNED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Approve Return",
      confirmPrompt: "Approve return, restore stock, and record a revenue refund entry?",
      tone: "warning",
    },
    {
      to: "RETURN_REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Return",
      confirmPrompt: "Reject this customer return request?",
      tone: "danger",
    },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const TERMINAL_ORDER_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
]);

export const STOCK_RESTORING_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "CANCELLED",
  "REJECTED",
  "RETURNED",
]);

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REJECTED: "Rejected",
  RETURN_REQUESTED: "Return Requested",
  RETURNED: "Returned",
  RETURN_REJECTED: "Return Rejected",
};

export const STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  CONFIRMED: "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300",
  SHIPPED: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300",
  DELIVERED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  CANCELLED: "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  REJECTED: "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300",
  RETURN_REQUESTED: "bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300",
  RETURNED: "bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300",
  RETURN_REJECTED: "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300",
};

/**
 * Check whether an order is still within the 7-day return window from delivery.
 */
export function isWithinReturnWindow(
  deliveredAt?: Date | string | null,
  now: Date = new Date()
): boolean {
  if (!deliveredAt) return false;
  const deliveredDate = new Date(deliveredAt);
  if (Number.isNaN(deliveredDate.getTime())) return false;
  const diffMs = now.getTime() - deliveredDate.getTime();
  return diffMs >= 0 && diffMs <= RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
}

/**
 * Get allowed next transition rules for the given current status, actor role, and delivery timestamp.
 */
export function getAllowedTransitionRules(
  currentStatus: OrderStatus,
  role: OrderActorRole,
  deliveredAt?: Date | string | null,
  now: Date = new Date()
): TransitionRule[] {
  const candidates = ORDER_TRANSITIONS[currentStatus] ?? [];
  return candidates.filter((rule) => {
    if (!rule.allowedRoles.includes(role)) return false;
    if (rule.requiresReturnWindow && !isWithinReturnWindow(deliveredAt, now)) {
      return false;
    }
    return true;
  });
}

/**
 * Validate whether a status transition is allowed on the server.
 */
export function canTransitionOrderStatus(params: {
  from: OrderStatus;
  to: OrderStatus;
  role: OrderActorRole;
  deliveredAt?: Date | string | null;
  note?: string;
  now?: Date;
}): { allowed: boolean; error?: string; rule?: TransitionRule } {
  const { from, to, role, deliveredAt, note, now = new Date() } = params;

  const candidates = ORDER_TRANSITIONS[from] ?? [];
  const rule = candidates.find((item) => item.to === to);

  if (!rule) {
    return {
      allowed: false,
      error: `Invalid order status transition from ${from} to ${to}.`,
    };
  }

  if (!rule.allowedRoles.includes(role)) {
    return {
      allowed: false,
      error: `Role ${role} is not allowed to transition an order from ${from} to ${to}.`,
    };
  }

  if (rule.requiresReturnWindow && !isWithinReturnWindow(deliveredAt, now)) {
    return {
      allowed: false,
      error: `Return window (${RETURN_WINDOW_DAYS} days from delivery) has expired.`,
    };
  }

  if (rule.requiresReason && (!note || !note.trim())) {
    return {
      allowed: false,
      error: `A reason is required when transitioning an order to ${STATUS_LABELS[to]}.`,
    };
  }

  return { allowed: true, rule };
}
