import { z } from "zod";

const optionalPositiveNumber = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.coerce.number().positive().optional(),
);

export const createProductSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().optional(),
  categoryId: z.string().min(1),
  weight: optionalPositiveNumber,
  length: optionalPositiveNumber,
  width: optionalPositiveNumber,
  height: optionalPositiveNumber,
  imageUrls: z.array(z.string().url()).optional(),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
