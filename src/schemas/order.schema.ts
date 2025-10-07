import { z } from 'zod';

export const orderItemSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  qty: z.number().int().positive('Quantity must be a positive integer'),
});

export const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1, 'Order must have at least one item'),
});

export const orderIdSchema = z.object({
  id: z.string().min(1),
});

export type OrderItem = z.infer<typeof orderItemSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type OrderIdParams = z.infer<typeof orderIdSchema>;
