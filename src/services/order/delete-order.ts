import { apiClient } from '@/shared/lib/api/client';
import { BASE_PATH } from './_base';

/**
 * DELETE /orders/{orderId} — Admin/Root-only hard delete. Only Pending or
 * Cancelled orders may be deleted (neither has stock still deducted, or the
 * backend restocks unconditionally before deleting); Confirmed/Completed
 * orders must go through the normal cancel flow instead and reject with 400.
 */
export async function deleteOrder(orderId: string): Promise<void> {
  await apiClient.delete(`${BASE_PATH}/orders/${orderId}`);
  return undefined;
}
