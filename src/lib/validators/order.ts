import { z } from "zod";

export const checkoutSchema = z.object({
  customerName: z.string().min(2, "Tên khách hàng tối thiểu 2 ký tự"),
  customerPhone: z.string().min(9, "Số điện thoại không hợp lệ"),
  customerAddress: z.string().min(5, "Địa chỉ tối thiểu 5 ký tự"),
  note: z.string().max(500).optional(),
  paymentMethod: z.enum(["COD", "BANK_TRANSFER"]),
  items: z
    .array(
      z.object({
        variantId: z.string().min(1),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1, "Giỏ hàng đang trống"),
});

export const confirmPaymentSchema = z.object({
  note: z.string().max(500).optional(),
});

export const updateOrderStatusSchema = z.object({
  orderStatus: z.enum([
    "NEW",
    "AWAITING_PAYMENT",
    "PAID",
    "PROCESSING",
    "SHIPPING",
    "DELIVERED",
  ]),
});

export const revenueQuerySchema = z.object({
  days: z.coerce.number().min(1).max(365).default(30),
});

export type CheckoutSchema = z.infer<typeof checkoutSchema>;
