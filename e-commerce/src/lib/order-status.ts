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
export type ActorRole = "USER" | "ADMIN";

export interface TransitionRule {
  to: OrderStatus;
  allowedRoles: ActorRole[];
  requiresReason: boolean;
  label: string;
}

export const TERMINAL_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
]);

export const REASON_REQUIRED_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURN_REJECTED",
]);

export const RETURN_WINDOW_DAYS = 7;
const RETURN_WINDOW_MS = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;

/**
 * Single source of truth for the order state machine (Part E2).
 * Both server validation and UI action buttons read from this map.
 */
export const ORDER_TRANSITIONS: Record<OrderStatus, TransitionRule[]> = {
  PENDING: [
    { to: "CONFIRMED", allowedRoles: ["ADMIN"], requiresReason: false, label: "Confirm Order" },
    { to: "REJECTED", allowedRoles: ["ADMIN"], requiresReason: true, label: "Reject Order" },
    { to: "CANCELLED", allowedRoles: ["USER", "ADMIN"], requiresReason: true, label: "Cancel Order" },
  ],
  CONFIRMED: [
    { to: "SHIPPED", allowedRoles: ["ADMIN"], requiresReason: false, label: "Mark Shipped" },
    { to: "REJECTED", allowedRoles: ["ADMIN"], requiresReason: true, label: "Reject Order" },
    { to: "CANCELLED", allowedRoles: ["USER", "ADMIN"], requiresReason: true, label: "Cancel Order" },
  ],
  SHIPPED: [
    { to: "DELIVERED", allowedRoles: ["ADMIN"], requiresReason: false, label: "Mark Delivered" },
  ],
  DELIVERED: [
    {
      to: "RETURN_REQUESTED",
      allowedRoles: ["USER"],
      requiresReason: true,
      label: "Request Return",
    },
  ],
  RETURN_REQUESTED: [
    { to: "RETURNED", allowedRoles: ["ADMIN"], requiresReason: false, label: "Approve Return" },
    { to: "RETURN_REJECTED", allowedRoles: ["ADMIN"], requiresReason: true, label: "Reject Return" },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

/** Returns true if the order status is terminal (no further transitions allowed). */
export function isTerminal(status: OrderStatus): boolean {
  return TERMINAL_STATUSES.has(status);
}

/** Returns true if transitioning into `toStatus` requires a non-empty reason. */
export function transitionRequiresReason(toStatus: OrderStatus): boolean {
  return REASON_REQUIRED_STATUSES.has(toStatus);
}

/**
 * Checks whether `deliveredAt` is within the 7-day return window for a DELIVERED order.
 */
export function canRequestReturn(order: {
  status: OrderStatus;
  deliveredAt?: Date | string | null;
}): boolean {
  if (order.status !== "DELIVERED" || !order.deliveredAt) {
    return false;
  }
  const deliveredMs = new Date(order.deliveredAt).getTime();
  if (Number.isNaN(deliveredMs)) {
    return false;
  }
  const elapsed = Date.now() - deliveredMs;
  return elapsed >= 0 && elapsed <= RETURN_WINDOW_MS;
}

/**
 * Checks if `role` can transition an order from `from` to `to`.
 * When `orderContext` is provided, also enforces the 7-day return window for RETURN_REQUESTED.
 */
export function canTransition(
  from: OrderStatus,
  to: OrderStatus,
  role: ActorRole,
  orderContext?: { deliveredAt?: Date | string | null }
): boolean {
  const rules = ORDER_TRANSITIONS[from] ?? [];
  const match = rules.find((rule) => rule.to === to && rule.allowedRoles.includes(role));
  if (!match) return false;

  if (to === "RETURN_REQUESTED" && orderContext) {
    return canRequestReturn({ status: from, deliveredAt: orderContext.deliveredAt });
  }

  return true;
}

/** Returns all transitions allowed from `status` for `role`. */
export function getAllowedTransitions(
  status: OrderStatus,
  role: ActorRole,
  orderContext?: { deliveredAt?: Date | string | null }
): TransitionRule[] {
  const rules = ORDER_TRANSITIONS[status] ?? [];
  return rules.filter((rule) => {
    if (!rule.allowedRoles.includes(role)) return false;
    if (rule.to === "RETURN_REQUESTED" && orderContext) {
      return canRequestReturn({ status, deliveredAt: orderContext.deliveredAt });
    }
    return true;
  });
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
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
