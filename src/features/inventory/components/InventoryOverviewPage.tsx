'use client';

import { useTranslations } from 'next-intl';
import {
  AppCard,
  AppCardHeader,
  AppCardTitle,
  AppCardContent,
  AppSkeleton,
  AppLoading,
  AppEmpty,
  AppTable,
  AppTableHeader,
  AppTableBody,
  AppTableRow,
  AppTableHead,
  AppTableCell,
} from '@/shared/ui';
import { EntityHeader } from '@/shared/entity';
import { StockStatusBadge, TransactionTimeline } from '@/shared/inventory';
import {
  useWarehousesSearchQuery,
  useInventoryStockSplitQuery,
  useWarehouseInventoryCountsQuery,
  useInventoryTransactionsSearchQuery,
} from '../api/inventory.queries';

// Warehouses are low-cardinality reference data (see WarehousesListPage) —
// fetching all of them for the stats grid + table is the same convention
// StockPage already relies on for its warehouse filter dropdown.
const WAREHOUSE_OPTIONS_PAGE_SIZE = 100;
const RECENT_TRANSACTIONS_PAGE_SIZE = 5;

export function InventoryOverviewPage() {
  const t = useTranslations('inventory.overview');

  const { data: warehousesResult, isLoading: warehousesLoading } = useWarehousesSearchQuery({
    pageSize: WAREHOUSE_OPTIONS_PAGE_SIZE,
  });
  const warehouses = warehousesResult?.items ?? [];

  const { inStockCount, outOfStockCount, isLoading: splitLoading } = useInventoryStockSplitQuery();
  const totalRecords =
    inStockCount != null && outOfStockCount != null ? inStockCount + outOfStockCount : undefined;

  const { countById: warehouseCountById, isLoading: warehouseCountsLoading } =
    useWarehouseInventoryCountsQuery(warehouses.map((w) => w.id));

  const { data: recentTransactionsResult, isLoading: recentTransactionsLoading } =
    useInventoryTransactionsSearchQuery({
      pageSize: RECENT_TRANSACTIONS_PAGE_SIZE,
      sorts: [{ field: 'createdAt', direction: 'desc' }],
    });
  const recentTransactions = recentTransactionsResult?.items ?? [];

  const stats = [
    { key: 'totalRecords', label: t('stats.totalRecords'), value: totalRecords },
    { key: 'inStock', label: t('stats.inStock'), value: inStockCount },
    { key: 'outOfStock', label: t('stats.outOfStock'), value: outOfStockCount },
    {
      key: 'totalWarehouses',
      label: t('stats.totalWarehouses'),
      value: warehousesResult?.totalCount,
    },
  ];
  const statsLoading = splitLoading || warehousesLoading;

  return (
    <div className="space-y-6">
      <EntityHeader title={t('title')} description={t('description')} />

      <div className="grid gap-4 sm:grid-cols-4">
        {stats.map((stat) => (
          <AppCard key={stat.key}>
            <AppCardHeader>
              <AppCardTitle className="text-muted-foreground text-sm font-medium">
                {stat.label}
              </AppCardTitle>
            </AppCardHeader>
            <AppCardContent>
              {statsLoading ? (
                <AppSkeleton className="h-8 w-16" />
              ) : (
                <p className="text-3xl font-semibold">{stat.value ?? '—'}</p>
              )}
            </AppCardContent>
          </AppCard>
        ))}
      </div>

      <AppCard>
        <AppCardHeader>
          <AppCardTitle>{t('warehouseTable.title')}</AppCardTitle>
        </AppCardHeader>
        <AppCardContent>
          {warehousesLoading ? (
            <AppLoading />
          ) : warehouses.length === 0 ? (
            <AppEmpty description={t('warehouseTable.empty')} />
          ) : (
            <div className="rounded-md border">
              <AppTable>
                <AppTableHeader>
                  <AppTableRow>
                    <AppTableHead>{t('warehouseTable.columns.code')}</AppTableHead>
                    <AppTableHead>{t('warehouseTable.columns.name')}</AppTableHead>
                    <AppTableHead>{t('warehouseTable.columns.status')}</AppTableHead>
                    <AppTableHead>{t('warehouseTable.columns.skuCount')}</AppTableHead>
                  </AppTableRow>
                </AppTableHeader>
                <AppTableBody>
                  {warehouses.map((warehouse) => (
                    <AppTableRow key={warehouse.id}>
                      <AppTableCell>{warehouse.code ?? '—'}</AppTableCell>
                      <AppTableCell>{warehouse.name ?? '—'}</AppTableCell>
                      <AppTableCell>
                        <StockStatusBadge value={warehouse.status} />
                      </AppTableCell>
                      <AppTableCell>
                        {warehouseCountsLoading ? (
                          <AppSkeleton className="h-4 w-8" />
                        ) : (
                          (warehouseCountById[warehouse.id] ?? '—')
                        )}
                      </AppTableCell>
                    </AppTableRow>
                  ))}
                </AppTableBody>
              </AppTable>
            </div>
          )}
        </AppCardContent>
      </AppCard>

      <AppCard>
        <AppCardHeader>
          <AppCardTitle>{t('recentTransactions.title')}</AppCardTitle>
        </AppCardHeader>
        <AppCardContent>
          {recentTransactionsLoading ? (
            <AppLoading />
          ) : (
            <TransactionTimeline transactions={recentTransactions} />
          )}
        </AppCardContent>
      </AppCard>
    </div>
  );
}
