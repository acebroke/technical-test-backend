import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  price_MAD: z.number().int().positive('Price must be a positive integer'),
  stock: z.number().int().nonnegative('Stock must be a non-negative integer').default(0),
  active: z.boolean().default(true),
});

export const updateProductSchema = z.object({
  name: z.string().min(1).optional(),
  price_MAD: z.number().int().positive().optional(),
  stock: z.number().int().nonnegative().optional(),
  active: z.boolean().optional(),
});

export const productQuerySchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().default(10),
});

export const productIdSchema = z.object({
  id: z.string().min(1),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductQuery = z.infer<typeof productQuerySchema>;
export type ProductIdParams = z.infer<typeof productIdSchema>;
