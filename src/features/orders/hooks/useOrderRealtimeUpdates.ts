'use client';

import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useHubEvent } from '@/shared/lib/realtime/useHubEvent';
import { orderKeys } from '../api/orders.queries';
import {
  OrderStatus,
  type GetOrderResponse,
  type SearchOrdersItemResponse,
  type OrderHistoryItemResponse,
} from '@/services/order';
import type { BackendPaginatedResult } from '@/services/shared/paginated-result';

/**
 * Wire shape of the Order service's real `OrderStatusUpdated` hub broadcast
 * (confirmed against a live payload — no longer the `'OrderStatusChanged'`
 * placeholder docs/realtime/signalr-strategy.md previously described).
 * `status` arrives as the C# enum's string name (e.g. `"Confirmed"`), which
 * indexes directly into `OrderStatus` to get the numeric value used
 * everywhere else in this app.
 */
export interface OrderStatusUpdatedEvent {
  orderId: string;
  customerId: string;
  status: keyof typeof OrderStatus;
  reason: string | null;
  totalAmount: number;
  updatedAt: string;
}

/**
 * On receipt, patches the cache directly with the event's own fields —
 * status/totalAmount/updatedAt/reason are authoritative, so there's no need
 * to wait on a network round-trip to reflect them:
 *
 * - `orderKeys.detail(event.orderId)` — covers `OrderDetailPage`'s status
 *   badge/summary card.
 * - Every cached `useOrdersSearchQuery` result — covers the admin
 *   `OrdersListPage` table and `OrderApproveListPage`'s Confirmed-only queue.
 * - Every cached `useOrderHistoryQuery` result — covers "My Orders"
 *   (`OrderHistoryListPage`).
 *
 * A status change can also move an order in or out of a filtered/sorted
 * search/history page (e.g. it should disappear from the Confirmed-only
 * Approve queue, or from a history page filtered to a different status),
 * which an in-place patch alone can't do — `orderKeys.searches()` and
 * `orderKeys.histories()` are still invalidated afterwards so the next
 * background refetch corrects membership/ordering; the patch just makes the
 * visible status update instant instead of waiting on that refetch (see
 * docs/modules/order-management.md).
 */
export function useOrderRealtimeUpdates(onEvent?: (event: OrderStatusUpdatedEvent) => void) {
  const queryClient = useQueryClient();

  const handler = useCallback(
    (event: OrderStatusUpdatedEvent) => {
      const status = OrderStatus[event.status];

      queryClient.setQueryData<GetOrderResponse>(orderKeys.detail(event.orderId), (old) =>
        old
          ? {
              ...old,
              status,
              totalAmount: event.totalAmount,
              updatedAt: event.updatedAt,
              cancellationReason: event.reason ?? old.cancellationReason,
            }
          : old,
      );

      queryClient.setQueriesData<BackendPaginatedResult<SearchOrdersItemResponse>>(
        { queryKey: orderKeys.searches() },
        (old) =>
          old
            ? {
                ...old,
                items: old.items.map((item) =>
                  item.id === event.orderId
                    ? {
                        ...item,
                        status,
                        totalAmount: event.totalAmount,
                        updatedAt: event.updatedAt,
                      }
                    : item,
                ),
              }
            : old,
      );
      queryClient.invalidateQueries({ queryKey: orderKeys.searches() });

      queryClient.setQueriesData<BackendPaginatedResult<OrderHistoryItemResponse>>(
        { queryKey: orderKeys.histories() },
        (old) =>
          old
            ? {
                ...old,
                items: old.items.map((item) =>
                  item.id === event.orderId
                    ? {
                        ...item,
                        status,
                        totalAmount: event.totalAmount,
                        updatedAt: event.updatedAt,
                      }
                    : item,
                ),
              }
            : old,
      );
      queryClient.invalidateQueries({ queryKey: orderKeys.histories() });

      onEvent?.(event);
    },
    [queryClient, onEvent],
  );

  useHubEvent<OrderStatusUpdatedEvent>('OrderStatusUpdated', handler);
}
