'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import type { ColumnDef } from '@tanstack/react-table';
import {
  AppDataTable,
  AppLoading,
  AppSearchBox,
  AppSelect,
  AppCard,
  AppCardHeader,
  AppCardTitle,
  AppCardContent,
  IconButton,
} from '@/shared/ui';
import { EntityHeader } from '@/shared/entity';
import { InventoryToolbar, InventoryFilters, StockQuantity } from '@/shared/inventory';
import { Eye } from 'lucide-react';
import { useSearchProductsQuery, useProductQuery } from '@/features/products';
import type { GetInventoryResponse } from '@/services/inventory';
import {
  useInventoriesSearchQuery,
  useWarehousesSearchQuery,
  useProductStockQuery,
  useProductsByIds,
} from '../api/inventory.queries';

// Reasonable bound for populating the warehouse filter dropdown — warehouses
// are low-cardinality reference data (see WarehousesListPage for the fully
// paginated warehouse view).
const WAREHOUSE_OPTIONS_PAGE_SIZE = 100;

const PAGE_SIZE = 20;

export function StockPage() {
  const t = useTranslations('inventory.stock');
  const tSummary = useTranslations('inventoryUi.summaryCard');
  const router = useRouter();

  // --- Section 1: look up a real stock rollup for a product/variation ---
  const [productSearch, setProductSearch] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<string | undefined>(undefined);
  const [selectedVariationId, setSelectedVariationId] = useState<string | undefined>(undefined);

  const { data: productResults } = useSearchProductsQuery({
    search: productSearch,
    page: 1,
    pageSize: 5,
  });
  const { data: selectedProduct } = useProductQuery(selectedProductId ?? '');
  const { data: stock, isLoading: stockLoading } = useProductStockQuery(selectedProductId ?? '', {
    productVariationId: selectedVariationId,
  });

  const variationOptions = (selectedProduct?.variations ?? []).map((v) => ({
    value: v.id,
    label: v.name ?? v.sku ?? v.id,
  }));

  // --- Section 2: paginated, warehouse-filterable inventory records ---
  const { data: warehousesResult } = useWarehousesSearchQuery({
    pageSize: WAREHOUSE_OPTIONS_PAGE_SIZE,
  });
  const warehouseOptions = (warehousesResult?.items ?? []).map((w) => ({
    id: w.id,
    label: w.name ?? w.code ?? w.id,
  }));

  const warehouseById = useMemo(() => {
    const map: Record<string, string> = {};
    (warehousesResult?.items ?? []).forEach((w) => {
      map[w.id] = w.name ?? w.code ?? w.id;
    });
    return map;
  }, [warehousesResult]);

  const [filters, setFilters] = useState<{ warehouseId?: string }>({});
  const [page, setPage] = useState(1);

  const { data: recordsResult, isLoading: recordsLoading } = useInventoriesSearchQuery({
    warehouseId: filters.warehouseId,
    page,
    pageSize: PAGE_SIZE,
  });

  const recordProductIds = useMemo(
    () => (recordsResult?.items ?? []).map((record) => record.productId),
    [recordsResult],
  );
  const { byId: productById } = useProductsByIds(recordProductIds);

  const columns: ColumnDef<GetInventoryResponse>[] = [
    {
      id: 'product',
      header: t('table.product'),
      cell: ({ row }) => {
        const product = productById[row.original.productId];
        const variation = product?.variations?.find(
          (v) => v.id === row.original.productVariationId,
        );
        const variationLabel = variation?.name ?? variation?.sku;
        return (
          <div>
            <div className="font-medium">
              {product?.name ?? product?.code ?? row.original.productId}
            </div>
            {variationLabel ? (
              <div className="text-muted-foreground text-xs">
                {tSummary('variant')}: {variationLabel}
              </div>
            ) : null}
          </div>
        );
      },
    },
    {
      id: 'warehouse',
      header: t('table.warehouse'),
      cell: ({ row }) => warehouseById[row.original.warehouseId] ?? row.original.warehouseId,
    },
    {
      id: 'quantity',
      header: t('table.quantity'),
      cell: ({ row }) => <StockQuantity value={row.original.quantity} />,
    },
  ];

  return (
    <div className="space-y-6">
      <EntityHeader title={t('title')} description={t('description')} />

      <AppCard>
        <AppCardHeader>
          <AppCardTitle>{t('lookup.title')}</AppCardTitle>
        </AppCardHeader>
        <AppCardContent className="space-y-3">
          <AppSearchBox
            onValueChange={setProductSearch}
            placeholder={t('lookup.searchPlaceholder')}
            className="max-w-sm"
          />
          <div className="flex flex-wrap gap-2">
            {(productResults?.items ?? []).map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => {
                  setSelectedProductId(product.id);
                  setSelectedVariationId(undefined);
                }}
                className="hover:bg-accent data-[selected=true]:border-primary rounded-md border px-3 py-1.5 text-sm"
                data-selected={selectedProductId === product.id}
              >
                {product.name ?? product.code ?? product.id}
              </button>
            ))}
          </div>

          {selectedProductId ? (
            <div className="space-y-3 border-t pt-3">
              {variationOptions.length > 0 ? (
                <AppSelect
                  options={variationOptions}
                  value={selectedVariationId}
                  onValueChange={setSelectedVariationId}
                  placeholder={t('lookup.allVariations')}
                />
              ) : null}
              {stockLoading ? (
                <AppLoading />
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground text-sm">
                    {t('lookup.totalQuantity')}:
                  </span>
                  <StockQuantity value={stock?.totalQuantity ?? 0} />
                </div>
              )}
              <p className="text-muted-foreground text-xs">{t('lookup.rollupNote')}</p>
            </div>
          ) : null}
        </AppCardContent>
      </AppCard>

      <div className="space-y-3">
        <h2 className="text-lg font-medium">{t('records.title')}</h2>

        <InventoryToolbar
          filters={
            <InventoryFilters
              value={filters}
              onChange={(next) => {
                setFilters(next);
                setPage(1);
              }}
              warehouses={warehouseOptions}
            />
          }
          onOpenById={(id) => router.push(`/inventory/${id}`)}
        />

        <AppDataTable<GetInventoryResponse>
          columns={columns}
          data={recordsResult?.items ?? []}
          page={page}
          pageCount={recordsResult?.totalPages ?? 1}
          onPageChange={setPage}
          isLoading={recordsLoading}
          emptyTitle={t('records.emptyTitle')}
          emptyDescription={t('records.emptyDescription')}
          rowActions={(record) => (
            <IconButton
              aria-label={t('actions.view')}
              onClick={() => router.push(`/inventory/${record.id}`)}
            >
              <Eye />
            </IconButton>
          )}
        />
      </div>
    </div>
  );
}
