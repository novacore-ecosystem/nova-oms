'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getOrder,
  getOrderHistory,
  cancelOrder,
  completeOrder,
  updateOrderOwnerInfo,
  updateOrder,
  deleteOrder,
  searchOrders,
  OrderStatus,
} from '@/services/order';
import { inventoryKeys } from '@/features/inventory';
import type { CriteriaFilter } from '@/services/shared/criteria-request';
import type { UpdateOrderOwnerInfoFormValues, EditOrderItemsFormValues } from '../orders.schema';

export const orderKeys = {
  all: ['orders'] as const,
  details: () => [...orderKeys.all, 'detail'] as const,
  detail: (id: string) => [...orderKeys.details(), id] as const,
  searches: () => [...orderKeys.all, 'search'] as const,
  search: (params: OrdersSearchParams) => [...orderKeys.searches(), params] as const,
  histories: () => [...orderKeys.all, 'history'] as const,
  history: (params: OrderHistoryParams) => [...orderKeys.histories(), params] as const,
};

export function useOrderQuery(orderId: string) {
  return useQuery({
    queryKey: orderKeys.detail(orderId),
    queryFn: () => getOrder(orderId),
    enabled: Boolean(orderId),
  });
}

export interface OrdersSearchParams {
  /** Free-text match against customerName — the only keyword-searchable field. */
  keyword?: string;
  /** Exact match only (`eq`) — the backend's `id` field allows no other operator. */
  orderId?: string;
  status?: OrderStatus;
  phone?: string;
  /** 'prefix' → `sw` (starts-with), 'suffix' → `ew` (ends-with). Both are indexed server-side (UsePhoneSearch). */
  phoneMode?: 'prefix' | 'suffix';
  createdFrom?: string;
  createdTo?: string;
  sortBy?: 'customerName' | 'status' | 'createdAt';
  sortDescending?: boolean;
  page?: number;
  pageSize?: number;
}

/**
 * SearchOrders' `status` filter is parsed on the backend via `Enum.Parse`
 * (BuildingBlock.Criteria's Enum field strategy), so the wire value must be
 * the C# enum's string name, not the numeric value this app otherwise uses
 * for OrderStatus everywhere else.
 */
const ORDER_STATUS_FILTER_VALUE: Record<OrderStatus, string> = {
  [OrderStatus.Pending]: 'Pending',
  [OrderStatus.Confirmed]: 'Confirmed',
  [OrderStatus.Cancelled]: 'Cancelled',
  [OrderStatus.Completed]: 'Completed',
};

/** Admin-only — POST /orders/search, the real system-wide order list/search. */
export function useOrdersSearchQuery(params: OrdersSearchParams) {
  return useQuery({
    queryKey: orderKeys.search(params),
    queryFn: () => {
      const filters: CriteriaFilter[] = [];
      if (params.orderId?.trim()) {
        filters.push({ field: 'id', operator: 'eq', value: params.orderId.trim() });
      }
      if (params.status !== undefined) {
        filters.push({
          field: 'status',
          operator: 'eq',
          value: ORDER_STATUS_FILTER_VALUE[params.status],
        });
      }
      if (params.phone?.trim()) {
        filters.push({
          field: 'phone',
          operator: params.phoneMode === 'suffix' ? 'ew' : 'sw',
          value: params.phone.trim(),
        });
      }
      if (params.createdFrom) {
        filters.push({ field: 'createdAt', operator: 'gte', value: params.createdFrom });
      }
      if (params.createdTo) {
        filters.push({ field: 'createdAt', operator: 'lte', value: params.createdTo });
      }
      return searchOrders({
        keyword: params.keyword || undefined,
        filters,
        sorts: params.sortBy
          ? [{ field: params.sortBy, direction: params.sortDescending ? 'desc' : 'asc' }]
          : undefined,
        page: params.page,
        pageSize: params.pageSize,
      });
    },
  });
}

export interface OrderHistoryParams {
  status?: OrderStatus;
  createdFrom?: string;
  createdTo?: string;
  sortBy?: 'status' | 'createdAt';
  sortDescending?: boolean;
  page?: number;
  pageSize?: number;
}

/**
 * Customer-facing counterpart to `useOrdersSearchQuery` — POST
 * /orders/history, always scoped server-side to the caller's own identity.
 * Filters are narrower than the admin search (only `status`/`createdAt`,
 * matching `OrderHistoryCriteriaDefinition` on the backend — no
 * customerName/phone, since every row is already the same customer).
 */
export function useOrderHistoryQuery(params: OrderHistoryParams) {
  return useQuery({
    queryKey: orderKeys.history(params),
    queryFn: () => {
      const filters: CriteriaFilter[] = [];
      if (params.status !== undefined) {
        filters.push({
          field: 'status',
          operator: 'eq',
          value: ORDER_STATUS_FILTER_VALUE[params.status],
        });
      }
      if (params.createdFrom) {
        filters.push({ field: 'createdAt', operator: 'gte', value: params.createdFrom });
      }
      if (params.createdTo) {
        filters.push({ field: 'createdAt', operator: 'lte', value: params.createdTo });
      }
      return getOrderHistory({
        filters,
        sorts: params.sortBy
          ? [{ field: params.sortBy, direction: params.sortDescending ? 'desc' : 'asc' }]
          : undefined,
        page: params.page,
        pageSize: params.pageSize,
      });
    },
  });
}

/**
 * `CancelOrderHandler` unconditionally restocks (idempotent, no-op if the
 * order's stock was never deducted) — invalidate the whole `inventory` tree
 * since the order only carries productId/variationId, not the Inventory
 * aggregate's own id, so specific entries can't be targeted from here.
 */
export function useCancelOrderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => cancelOrder(orderId),
    onSuccess: (_data, orderId) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderId) });
      queryClient.invalidateQueries({ queryKey: orderKeys.searches() });
      queryClient.invalidateQueries({ queryKey: orderKeys.histories() });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
    },
  });
}

/** Admin-only — POST /orders/{orderId}/complete, only valid on a Confirmed order. */
export function useCompleteOrderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => completeOrder(orderId),
    onSuccess: (_data, orderId) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderId) });
      queryClient.invalidateQueries({ queryKey: orderKeys.searches() });
      queryClient.invalidateQueries({ queryKey: orderKeys.histories() });
    },
  });
}

/** PATCH /orders/{orderId}/owner-info — only valid while the order is Pending or Confirmed. */
export function useUpdateOrderOwnerInfoMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      orderId,
      values,
    }: {
      orderId: string;
      values: UpdateOrderOwnerInfoFormValues;
    }) => updateOrderOwnerInfo(orderId, values),
    onSuccess: (_data, { orderId }) =>
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderId) }),
  });
}

/** PUT /orders/{orderId} — only valid while the order is Pending. */
export function useUpdateOrderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, values }: { orderId: string; values: EditOrderItemsFormValues }) =>
      updateOrder(orderId, {
        items: values.items.map((item) => ({
          productId: item.productId,
          variationId: item.variationId,
          quantity: Number(item.quantity),
          discount: item.discount ? Number(item.discount) : undefined,
        })),
      }),
    onSuccess: (_data, { orderId }) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderId) });
      queryClient.invalidateQueries({ queryKey: orderKeys.searches() });
      queryClient.invalidateQueries({ queryKey: orderKeys.histories() });
    },
  });
}

/**
 * Admin-only — DELETE /orders/{orderId}, only valid while Pending or
 * Cancelled. `DeleteOrderHandler` unconditionally restocks before deleting —
 * same whole-tree inventory invalidation as cancel, for the same reason.
 */
export function useDeleteOrderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => deleteOrder(orderId),
    onSuccess: (_data, orderId) => {
      queryClient.removeQueries({ queryKey: orderKeys.detail(orderId) });
      queryClient.invalidateQueries({ queryKey: orderKeys.searches() });
      queryClient.invalidateQueries({ queryKey: orderKeys.histories() });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
    },
  });
}
