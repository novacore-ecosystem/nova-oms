import { apiClient } from '@/shared/lib/api/client';
import { BASE_PATH } from './_base';

export interface CartItemResponse {
  productId: string;
  variationId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  /** Live from Inventory Service as of this response. */
  availableStock: number;
  /** True when `quantity` exceeds `availableStock`. The line is kept (not dropped) so the UI can mark/disable it. */
  isInsufficientStock: boolean;
}

/**
 * Never a stale snapshot — every read re-resolves name/price/availability from
 * the product catalog; a line whose variation was deleted or made permanently
 * unorderable is dropped before the response is built. An insufficient-STOCK
 * line is different — it's kept and marked via `isInsufficientStock`, not
 * dropped, so the user can see and act on it (remove/replace) rather than
 * having it silently vanish.
 */
export interface CartResponse {
  items: CartItemResponse[];
  totalAmount: number;
}

/** GET /cart — the user is resolved server-side from the auth session, never passed explicitly. */
export async function getCart(): Promise<CartResponse> {
  const res = await apiClient.get(`${BASE_PATH}/cart`);
  return res.data;
}
