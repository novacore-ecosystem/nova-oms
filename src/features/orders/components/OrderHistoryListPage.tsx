'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useQueryClient } from '@tanstack/react-query';
import {
  AppEmpty,
  AppLoading,
  AppPagination,
  AppSelect,
  PrimaryButton,
  RefreshButton,
} from '@/shared/ui';
import { EntityHeader, FilterPanel } from '@/shared/entity';
import { OrderSummaryCard, ORDER_STATUS_LABEL_KEYS } from '@/shared/commerce';
import { OrderStatus } from '@/services/order';
import { useOrderHistoryQuery, orderKeys } from '../api/orders.queries';
import { useOrderRealtimeUpdates } from '../hooks/useOrderRealtimeUpdates';

const PAGE_SIZE = 12;

/** Sentinel item value for "no status filter" — Radix Select can't represent a real selection with an empty string. */
const ANY_STATUS = '__any__';

/**
 * Customer-facing order history — `POST /orders/history`, always scoped
 * server-side to the caller's own identity (no `customerId` accepted from
 * the request). Filter/sort whitelist is narrower than the admin
 * `OrdersListPage` (only status/createdAt — every row is already the same
 * customer), so no keyword/phone search here.
 */
export function OrderHistoryListPage() {
  const t = useTranslations('orders.history');
  const tStatus = useTranslations('commerce.orderStatus');
  const router = useRouter();
  const queryClient = useQueryClient();
  useOrderRealtimeUpdates();

  const [status, setStatus] = useState<OrderStatus | undefined>(undefined);
  const [page, setPage] = useState(1);

  const { data, isLoading } = useOrderHistoryQuery({
    status,
    sortBy: 'createdAt',
    sortDescending: true,
    page,
    pageSize: PAGE_SIZE,
  });

  const statusOptions = [
    { value: ANY_STATUS, label: t('anyStatus') },
    ...(Object.values(OrderStatus) as OrderStatus[]).map((value) => ({
      value: String(value),
      label: tStatus(ORDER_STATUS_LABEL_KEYS[value]),
    })),
  ];

  function handleRefresh() {
    queryClient.invalidateQueries({ queryKey: orderKeys.histories() });
  }

  function handleStatusChange(value: string) {
    setStatus(value === ANY_STATUS ? undefined : (Number(value) as OrderStatus));
    setPage(1);
  }

  return (
    <div className="space-y-4">
      <EntityHeader
        title={t('title')}
        actions={
          <>
            <FilterPanel
              active={status !== undefined}
              onClear={() => handleStatusChange(ANY_STATUS)}
            >
              <div className="space-y-1.5">
                <label className="text-sm font-medium">{t('filters.status')}</label>
                <AppSelect
                  options={statusOptions}
                  value={status !== undefined ? String(status) : ANY_STATUS}
                  onValueChange={handleStatusChange}
                />
              </div>
            </FilterPanel>
            <RefreshButton aria-label={t('refresh')} onClick={handleRefresh} />
          </>
        }
      />

      {isLoading ? (
        <AppLoading />
      ) : !data || data.items.length === 0 ? (
        <AppEmpty
          title={t('emptyTitle')}
          description={t('emptyDescription')}
          action={
            status === undefined ? (
              <PrimaryButton onClick={() => router.push('/shop')}>
                {t('browseProducts')}
              </PrimaryButton>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((order) => (
              <Link key={order.id} href={`/orders/${order.id}`} className="block">
                <OrderSummaryCard order={order} />
              </Link>
            ))}
          </div>

          <AppPagination page={page} pageCount={data.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
