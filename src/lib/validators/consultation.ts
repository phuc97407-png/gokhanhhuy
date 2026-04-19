import { z } from "zod";

export const createConsultationSchema = z.object({
  customerName: z
    .string()
    .min(2, "Họ tên phải có ít nhất 2 ký tự")
    .max(100, "Họ tên quá dài"),
  customerPhone: z
    .string()
    .min(9, "Số điện thoại không hợp lệ")
    .max(15, "Số điện thoại không hợp lệ")
    .regex(/^[0-9+\-\s()]+$/, "Số điện thoại không hợp lệ"),
  customerEmail: z
    .string()
    .email("Email không hợp lệ")
    .optional()
    .or(z.literal("")),
  address: z.string().max(500).optional().or(z.literal("")),
  type: z.enum(["FURNITURE", "RENOVATION", "CONSULTATION"]).default("CONSULTATION"),
  budget: z.string().max(100).optional().or(z.literal("")),
  area: z.string().max(50).optional().or(z.literal("")),
  style: z.string().max(100).optional().or(z.literal("")),
  message: z
    .string()
    .min(10, "Vui lòng mô tả chi tiết hơn (ít nhất 10 ký tự)")
    .max(2000, "Mô tả quá dài"),
  preferredDate: z.string().max(50).optional().or(z.literal("")),
});

export const updateConsultationSchema = z.object({
  status: z
    .enum(["NEW", "CONTACTED", "IN_PROGRESS", "COMPLETED", "CANCELLED"])
    .optional(),
  adminNote: z.string().max(1000).optional(),
});

export type CreateConsultationInput = z.infer<typeof createConsultationSchema>;
export type UpdateConsultationInput = z.infer<typeof updateConsultationSchema>;
