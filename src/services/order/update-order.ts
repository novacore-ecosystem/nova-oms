import { apiClient } from '@/shared/lib/api/client';
import { BASE_PATH } from './_base';
import type { OrderStatus } from './types/order-status';

export interface UpdateOrderItemRequestDto {
  productId: string;
  variationId: string;
  quantity: number;
  discount?: number;
}

export interface UpdateOrderRequest {
  items: UpdateOrderItemRequestDto[];
}

export interface UpdateOrderResponse {
  orderId: string;
  totalAmount: number;
  status: OrderStatus;
}

/**
 * PUT /orders/{orderId} — replaces a Pending order's item list wholesale,
 * re-validating catalog/stock the same way CreateOrder does. Orders that have
 * already left Pending (Confirmed/Cancelled/Completed) reject with 400. No
 * ownership check beyond an authenticated session — see
 * `Order.API/Endpoints/UpdateOrder.cs`.
 */
export async function updateOrder(
  orderId: string,
  request: UpdateOrderRequest,
): Promise<UpdateOrderResponse> {
  const res = await apiClient.put(`${BASE_PATH}/orders/${orderId}`, request);
  return res.data;
}
