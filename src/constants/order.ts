export const PAYMENT_STATUSES = ["PENDING", "PAID", "CANCELLED"] as const;

export const ORDER_STATUSES = [
  "NEW",
  "AWAITING_PAYMENT",
  "PAID",
  "PROCESSING",
  "SHIPPING",
  "DELIVERED",
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  NEW: ["AWAITING_PAYMENT", "PROCESSING"],
  AWAITING_PAYMENT: ["PAID", "PROCESSING"],
  PAID: ["PROCESSING"],
  PROCESSING: ["SHIPPING"],
  SHIPPING: ["DELIVERED"],
  DELIVERED: [],
};

export function canTransitionOrderStatus(
  from: OrderStatus,
  to: OrderStatus,
): boolean {
  return ORDER_STATUS_TRANSITIONS[from].includes(to);
}
