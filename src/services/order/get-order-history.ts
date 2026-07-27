import { apiClient } from '@/shared/lib/api/client';
import { BASE_PATH } from './_base';
import type { CriteriaRequest } from '@/services/shared/criteria-request';
import type { BackendPaginatedResult } from '@/services/shared/paginated-result';
import type { OrderStatus } from './types/order-status';

export interface OrderHistoryItemResponse {
  id: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * POST /orders/history — customer-facing counterpart to `searchOrders`
 * (admin-only, any customer): the caller's identity always comes from their
 * own auth token, no `customerId` is ever accepted in the request. Filters
 * allow only `status`/`createdAt` — narrower than `searchOrders` — since
 * every row is already the same customer (see Order.Application's
 * OrderHistoryCriteriaDefinition on the backend).
 */
export function getOrderHistory(
  request: CriteriaRequest = {},
): Promise<BackendPaginatedResult<OrderHistoryItemResponse>> {
  return apiClient.post(`${BASE_PATH}/orders/history`, request).then((res) => res.data);
}
