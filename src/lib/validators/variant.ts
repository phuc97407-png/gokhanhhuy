import { z } from "zod";

export const createVariantSchema = z.object({
  productId: z.string().min(1, "Vui lòng chọn sản phẩm"),
  color: z.string().min(1, "Màu sắc không được để trống"),
  material: z.string().min(1, "Chất liệu không được để trống"),
  price: z.coerce.number().positive("Giá bán phải lớn hơn 0"),
  stock: z.coerce.number().int().min(0, "Tồn kho không được âm").default(0),
  sku: z.string().min(3, "SKU tối thiểu 3 ký tự"),
});

const optionalPositiveNumber = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.coerce.number().positive().optional(),
);

const optionalNonNegativeInt = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.coerce.number().int().min(0).optional(),
);

export const updateVariantSchema = z
  .object({
    color: z.string().min(1).optional(),
    material: z.string().min(1).optional(),
    price: optionalPositiveNumber,
    stock: optionalNonNegativeInt,
    sku: z.string().min(3).optional(),
  })
  .refine((input) => Object.keys(input).length > 0, {
    message: "Cần ít nhất một trường để cập nhật",
  });

export const listVariantQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(200).default(20),
  q: z.string().trim().min(1).optional(),
  productId: z.string().trim().min(1).optional(),
  all: z.coerce.boolean().optional(),
});

export type CreateVariantInput = z.infer<typeof createVariantSchema>;
export type UpdateVariantInput = z.infer<typeof updateVariantSchema>;
export type ListVariantQueryInput = z.infer<typeof listVariantQuerySchema>;
