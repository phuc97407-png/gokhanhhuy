import type { PaymentMethod } from "@/constants/payment";
import type { OrderStatus, PaymentStatus } from "@/constants/order";

export interface CheckoutItemInput {
  variantId: string;
  quantity: number;
}

export interface CheckoutInput {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  note?: string;
  paymentMethod: PaymentMethod;
  items: CheckoutItemInput[];
}

export interface RevenuePoint {
  date: string;
  totalRevenue: number;
  orderCount: number;
}

export interface OrderSummary {
  id: string;
  orderCode: string;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  createdAt: string;
}
