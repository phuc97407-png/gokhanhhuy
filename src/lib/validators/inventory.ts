import { z } from "zod";

export const importInventorySchema = z.object({
  variantId: z.string().min(1),
  quantity: z.coerce.number().int().positive(),
  note: z.string().max(500).optional(),
});

export const inventoryLogQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(200).default(20),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  q: z.string().trim().min(1).optional(),
  type: z.enum(["IMPORT", "EXPORT"]).optional(),
  productId: z.string().trim().min(1).optional(),
  from: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  to: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});

export const inventoryCsvColumnSchema = z.enum([
  "createdAt",
  "productName",
  "sku",
  "material",
  "color",
  "type",
  "quantity",
  "note",
]);

export const inventoryExportQuerySchema = z.object({
  q: z.string().trim().min(1).optional(),
  type: z.enum(["IMPORT", "EXPORT"]).optional(),
  productId: z.string().trim().min(1).optional(),
  from: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  to: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  columns: z.array(inventoryCsvColumnSchema).min(1).optional(),
});

export type ImportInventoryInput = z.infer<typeof importInventorySchema>;
export type InventoryLogQueryInput = z.infer<typeof inventoryLogQuerySchema>;
export type InventoryCsvColumn = z.infer<typeof inventoryCsvColumnSchema>;
export type InventoryExportQueryInput = z.infer<
  typeof inventoryExportQuerySchema
>;
