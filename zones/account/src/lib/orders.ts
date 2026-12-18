import type { BadgeProps } from "@timmbr/ui";
import { strings } from "@/app/strings";
import type { OrderStatus, PaymentStatus } from "@/lib/api/types";

/** Order filters (tabs) → the statuses each one asks core for. */
export const ORDER_FILTERS = {
  all: [],
  pending: ["PENDING"],
  active: ["CONFIRMED", "PROCESSING", "SHIPPED"],
  delivered: ["DELIVERED"],
  closed: ["CANCELLED", "RETURNED"],
} as const satisfies Record<string, readonly OrderStatus[]>;

export type OrderFilter = keyof typeof ORDER_FILTERS;

export function parseOrderFilter(
  value: string | string[] | undefined,
): OrderFilter {
  const key = Array.isArray(value) ? value[0] : value;
  return key && key in ORDER_FILTERS ? (key as OrderFilter) : "all";
}

/** Fallback `#TMB-XXXXXXXX` when core has not sent `orderNumber`. */
export function orderNumber(orderId: string): string {
  return `#TMB-${orderId.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
}

/** Customer-facing order label for headings and links. */
export function orderReference(order: {
  id: string;
  orderNumber?: string | null;
}): string {
  const ref = order.orderNumber?.trim() || orderNumber(order.id);
  return ref.startsWith("#") ? `Order ${ref}` : strings.orders.number(ref);
}

type Tone = NonNullable<BadgeProps["variant"]>;

/** One Badge variant per order status (semantic, not grouped by list filter tab). */
const STATUS_TONE: Record<OrderStatus, Tone> = {
  PENDING: "warning",
  CONFIRMED: "success",
  PROCESSING: "secondary",
  SHIPPED: "info",
  DELIVERED: "success",
  CANCELLED: "subtle",
  RETURNED: "warning",
};

const PAYMENT_TONE: Record<PaymentStatus, Tone> = {
  PENDING: "warning",
  PROCESSING: "info",
  PAID: "success",
  FAILED: "destructive",
  CANCELLED: "subtle",
  REFUNDED: "subtle",
  PARTIALLY_REFUNDED: "subtle",
};

export function orderStatusDisplay(status: OrderStatus) {
  return {
    label: strings.orders.status[status] ?? status,
    tone: STATUS_TONE[status] ?? "subtle",
  };
}

export function paymentStatusDisplay(status: PaymentStatus) {
  return {
    label: strings.orders.paymentStatus[status] ?? status,
    tone: PAYMENT_TONE[status] ?? "subtle",
  };
}

/**
 * Steps for the order tracker. Normal path: Placed → Confirmed → Processing →
 * Shipped → Delivered. Cancelled and returned orders end with a failed step.
 */
export function orderTracker(status: OrderStatus): {
  steps: { id: string; label: string }[];
  current: number;
  failed: boolean;
} {
  const t = strings.orders.tracker;
  const normal = [
    { id: "placed", label: t.placed },
    { id: "confirmed", label: t.confirmed },
    { id: "processing", label: t.processing },
    { id: "shipped", label: t.shipped },
    { id: "delivered", label: t.delivered },
  ];
  switch (status) {
    case "PENDING":
      return { steps: normal, current: 0, failed: false };
    case "CONFIRMED":
      return { steps: normal, current: 1, failed: false };
    case "PROCESSING":
      return { steps: normal, current: 2, failed: false };
    case "SHIPPED":
      return { steps: normal, current: 3, failed: false };
    case "DELIVERED":
      return { steps: normal, current: normal.length, failed: false };
    case "CANCELLED":
      return {
        steps: [normal[0], { id: "cancelled", label: t.cancelled }],
        current: 1,
        failed: true,
      };
    case "RETURNED":
      return {
        steps: [...normal, { id: "returned", label: t.returned }],
        current: normal.length,
        failed: true,
      };
  }
}

const ACTIVITY_EVENT_ALIASES: Record<
  string,
  keyof typeof strings.orders.activity.events
> = {
  STATUS_TRANSITION: "STATUS_TRANSITION",
  CUSTOMER_UPDATE: "CUSTOMER_UPDATE",
  ORDER_DISPATCHED: "ORDER_DISPATCHED",
  ORDER_DELIVERED: "ORDER_DELIVERED",
  CANCELLATION_EXECUTED: "CANCELLATION_EXECUTED",
  CANCELLATION_APPROVED: "CANCELLATION_APPROVED",
};

/** Title for a customer-visible activity row. */
export function activityEventTitle(eventType: string): string {
  const key = ACTIVITY_EVENT_ALIASES[eventType.toUpperCase()];
  if (key) return strings.orders.activity.events[key];
  return eventType
    .split("_")
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ");
}

export function paymentMethodLabel(
  provider: string | null | undefined,
): string | null {
  if (!provider) return null;
  const key =
    provider.toUpperCase() as keyof typeof strings.orders.paymentMethod;
  return strings.orders.paymentMethod[key] ?? provider;
}
