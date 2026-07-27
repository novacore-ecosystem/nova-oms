import { z } from 'zod';

/** Mirrors UpdateOrderOwnerInfoRequest (src/services/order/update-order-owner-info.ts). */
export const updateOrderOwnerInfoSchema = z.object({
  customerPhone: z.string().min(1),
  // 500-char cap matches the backend's shippingAddress column (see docs/backend/order/README.md).
  shippingAddress: z.string().min(1).max(500),
});

export type UpdateOrderOwnerInfoFormValues = z.infer<typeof updateOrderOwnerInfoSchema>;

const optionalNumericString = z
  .string()
  .optional()
  .refine((v) => !v || !Number.isNaN(Number(v)), 'Must be a number');

export const MAX_ORDER_ITEMS = 50;
/** Matches CreateOrderValidator.MaxQuantityPerItem (also used by UpdateOrderValidator). */
export const MAX_ITEM_QUANTITY = 100;

const quantityString = z
  .string()
  .min(1, 'Quantity must be a number')
  .refine((v) => !Number.isNaN(Number(v)), 'Quantity must be a number')
  .refine((v) => Number(v) >= 1 && Number(v) <= MAX_ITEM_QUANTITY, {
    message: `Quantity must be between 1 and ${MAX_ITEM_QUANTITY}`,
  });

/**
 * Mirrors UpdateOrderRequest (src/services/order/update-order.ts). `variationId`
 * has to be resolved separately from the order's own item list — GetOrder's
 * response never carries it (see docs/tasks/2026-07-27/Task3_...md) — so it's
 * a required field here, filled in by whoever builds the form's defaults, not
 * a `getOrder` passthrough. `quantity`/`discount` are numeric strings, not
 * `z.coerce.number()`, for the same reason as products.schema.ts — parsing to
 * a real number happens where the request payload is built.
 */
export const editOrderItemSchema = z.object({
  productId: z.string().min(1),
  productName: z.string().nullable().optional(),
  variationId: z.string().min(1, 'Select a variation'),
  quantity: quantityString,
  discount: optionalNumericString,
});

export const editOrderItemsSchema = z.object({
  items: z
    .array(editOrderItemSchema)
    .min(1, 'Order must contain at least one item')
    .max(MAX_ORDER_ITEMS, `Order cannot contain more than ${MAX_ORDER_ITEMS} items`),
});

export type EditOrderItemsFormValues = z.infer<typeof editOrderItemsSchema>;
