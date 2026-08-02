'use client';

import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getWarehouse,
  createWarehouse,
  getInventory,
  getInventoryHistory,
  getProductStock,
  searchWarehouses,
  searchInventories,
  searchInventoryTransactions,
  stockIn,
  stockOut,
  adjustStock,
  type GetProductStockParams,
} from '@/services/inventory';
import { getProduct, type GetProductResponse } from '@/services/product';
import { productKeys } from '@/features/products';
import type { CriteriaFilter, CriteriaSort } from '@/services/shared/criteria-request';
import type {
  CreateWarehouseFormValues,
  StockInFormValues,
  StockOutFormValues,
  AdjustStockFormValues,
} from '../inventory.schema';

export const warehouseKeys = {
  all: ['warehouses'] as const,
  details: () => [...warehouseKeys.all, 'detail'] as const,
  detail: (id: string) => [...warehouseKeys.details(), id] as const,
  searches: () => [...warehouseKeys.all, 'search'] as const,
  search: (params: WarehousesSearchParams) => [...warehouseKeys.searches(), params] as const,
};

export const inventoryKeys = {
  all: ['inventory'] as const,
  details: () => [...inventoryKeys.all, 'detail'] as const,
  detail: (id: string) => [...inventoryKeys.details(), id] as const,
  history: (id: string) => [...inventoryKeys.all, 'history', id] as const,
  productStock: (productId: string, params: GetProductStockParams) =>
    [...inventoryKeys.all, 'product-stock', productId, params] as const,
  searches: () => [...inventoryKeys.all, 'search'] as const,
  search: (params: InventoriesSearchParams) => [...inventoryKeys.searches(), params] as const,
  transactionSearches: () => [...inventoryKeys.all, 'transaction-search'] as const,
  transactionSearch: (params: InventoryTransactionsSearchParams) =>
    [...inventoryKeys.transactionSearches(), params] as const,
  stockSplit: (kind: 'in' | 'out') => [...inventoryKeys.all, 'stock-split', kind] as const,
  warehouseCount: (warehouseId: string) =>
    [...inventoryKeys.all, 'warehouse-count', warehouseId] as const,
};

export function useWarehouseQuery(warehouseId: string) {
  return useQuery({
    queryKey: warehouseKeys.detail(warehouseId),
    queryFn: () => getWarehouse(warehouseId),
    enabled: Boolean(warehouseId),
  });
}

export interface WarehousesSearchParams {
  search?: string;
  page?: number;
  pageSize?: number;
}

export function useWarehousesSearchQuery(params: WarehousesSearchParams = {}) {
  return useQuery({
    queryKey: warehouseKeys.search(params),
    queryFn: () =>
      searchWarehouses({
        keyword: params.search || undefined,
        page: params.page,
        pageSize: params.pageSize,
      }),
  });
}

export function useCreateWarehouseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: CreateWarehouseFormValues) => createWarehouse(values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: warehouseKeys.searches() }),
  });
}

export function useInventoryQuery(inventoryId: string) {
  return useQuery({
    queryKey: inventoryKeys.detail(inventoryId),
    queryFn: () => getInventory(inventoryId),
    enabled: Boolean(inventoryId),
  });
}

export function useInventoryHistoryQuery(inventoryId: string) {
  return useQuery({
    queryKey: inventoryKeys.history(inventoryId),
    queryFn: () => getInventoryHistory(inventoryId),
    enabled: Boolean(inventoryId),
  });
}

export interface InventoriesSearchParams {
  warehouseId?: string;
  page?: number;
  pageSize?: number;
}

export function useInventoriesSearchQuery(params: InventoriesSearchParams = {}) {
  return useQuery({
    queryKey: inventoryKeys.search(params),
    queryFn: () => {
      const filters: CriteriaFilter[] = [];
      if (params.warehouseId) {
        filters.push({ field: 'warehouseId', operator: 'eq', value: params.warehouseId });
      }
      return searchInventories({ filters, page: params.page, pageSize: params.pageSize });
    },
  });
}

export interface InventoryTransactionsSearchParams {
  warehouseId?: string;
  /** Opaque numeric InventoryTransactionType as a string (see types/inventory-transaction-type.ts). */
  type?: string;
  sorts?: CriteriaSort[];
  page?: number;
  pageSize?: number;
}

export function useInventoryTransactionsSearchQuery(
  params: InventoryTransactionsSearchParams = {},
) {
  return useQuery({
    queryKey: inventoryKeys.transactionSearch(params),
    queryFn: () => {
      const filters: CriteriaFilter[] = [];
      if (params.warehouseId) {
        filters.push({ field: 'warehouseId', operator: 'eq', value: params.warehouseId });
      }
      if (params.type) {
        filters.push({ field: 'type', operator: 'eq', value: Number(params.type) });
      }
      return searchInventoryTransactions({
        filters,
        sorts: params.sorts,
        page: params.page,
        pageSize: params.pageSize,
      });
    },
  });
}

/**
 * Two cheap `pageSize: 1` searches reading only `totalCount` — the backend
 * has no aggregate stats endpoint, so this is the honest alternative to
 * fetching every record just to count them. See inventory Overview page.
 */
export function useInventoryStockSplitQuery() {
  const queries = useQueries({
    queries: [
      {
        queryKey: inventoryKeys.stockSplit('in'),
        queryFn: () =>
          searchInventories({
            filters: [{ field: 'quantity', operator: 'gt', value: 0 }],
            pageSize: 1,
          }),
      },
      {
        queryKey: inventoryKeys.stockSplit('out'),
        queryFn: () =>
          searchInventories({
            filters: [{ field: 'quantity', operator: 'lte', value: 0 }],
            pageSize: 1,
          }),
      },
    ],
  });

  return {
    inStockCount: queries[0]?.data?.totalCount,
    outOfStockCount: queries[1]?.data?.totalCount,
    isLoading: queries.some((q) => q.isLoading),
  };
}

/**
 * Per-warehouse inventory-record count, same useQueries N-parallel shape as
 * useProductsByIds above — warehouses are low-cardinality reference data
 * (see WarehousesListPage), so N small requests is the accepted pattern.
 */
export function useWarehouseInventoryCountsQuery(warehouseIds: string[]) {
  const uniqueIds = Array.from(new Set(warehouseIds));
  const queries = useQueries({
    queries: uniqueIds.map((id) => ({
      queryKey: inventoryKeys.warehouseCount(id),
      queryFn: () =>
        searchInventories({
          filters: [{ field: 'warehouseId', operator: 'eq', value: id }],
          pageSize: 1,
        }),
    })),
  });

  const countById: Record<string, number> = {};
  uniqueIds.forEach((id, index) => {
    const count = queries[index]?.data?.totalCount;
    if (count != null) countById[id] = count;
  });

  return { countById, isLoading: queries.some((q) => q.isLoading) };
}

/**
 * Batch-resolves productId -> product (name, code, variations) for a set of
 * inventory rows. `GetInventoryResponse`/`SearchInventoriesItemResponse` only
 * ever carry `productId`/`productVariationId` — no denormalized name exists
 * on the Inventory service's own DTOs, per `SearchInventoriesQuery.cs` — so
 * callers that want to show a human-readable product/variant instead of raw
 * GUIDs resolve it here, one `getProduct` per distinct id, cached under the
 * same `productKeys.detail` key the Products feature itself uses.
 */
export function useProductsByIds(productIds: string[]) {
  const uniqueIds = Array.from(new Set(productIds));
  const queries = useQueries({
    queries: uniqueIds.map((id) => ({
      queryKey: productKeys.detail(id),
      queryFn: () => getProduct(id),
    })),
  });

  const byId: Record<string, GetProductResponse> = {};
  uniqueIds.forEach((id, index) => {
    const data = queries[index]?.data;
    if (data) byId[id] = data;
  });

  return { byId, isLoading: queries.some((q) => q.isLoading) };
}

export function useProductStockQuery(productId: string, params: GetProductStockParams = {}) {
  return useQuery({
    queryKey: inventoryKeys.productStock(productId, params),
    queryFn: () => getProductStock(productId, params),
    enabled: Boolean(productId),
  });
}

function invalidateInventory(queryClient: ReturnType<typeof useQueryClient>, inventoryId: string) {
  queryClient.invalidateQueries({ queryKey: inventoryKeys.detail(inventoryId) });
  queryClient.invalidateQueries({ queryKey: inventoryKeys.history(inventoryId) });
  queryClient.invalidateQueries({ queryKey: inventoryKeys.searches() });
  queryClient.invalidateQueries({ queryKey: inventoryKeys.transactionSearches() });
}

export function useStockInMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ inventoryId, values }: { inventoryId: string; values: StockInFormValues }) =>
      stockIn(inventoryId, { quantity: Number(values.quantity), reason: values.reason }),
    onSuccess: (_data, { inventoryId }) => invalidateInventory(queryClient, inventoryId),
  });
}

export function useStockOutMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ inventoryId, values }: { inventoryId: string; values: StockOutFormValues }) =>
      stockOut(inventoryId, { quantity: Number(values.quantity), reason: values.reason }),
    onSuccess: (_data, { inventoryId }) => invalidateInventory(queryClient, inventoryId),
  });
}

export function useAdjustStockMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ inventoryId, values }: { inventoryId: string; values: AdjustStockFormValues }) =>
      adjustStock(inventoryId, { newQuantity: Number(values.newQuantity), reason: values.reason }),
    onSuccess: (_data, { inventoryId }) => invalidateInventory(queryClient, inventoryId),
  });
}
