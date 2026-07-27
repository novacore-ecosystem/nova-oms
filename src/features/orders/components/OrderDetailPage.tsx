'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  AppLoading,
  AppEmpty,
  AppModal,
  AppTabs,
  AppTabsList,
  AppTabsTrigger,
  AppTabsContent,
  CancelButton,
  DeleteButton,
  SecondaryButton,
  toast,
} from '@/shared/ui';
import { EntityDetailHeader, AuditTrailButton } from '@/shared/entity';
import {
  OrderSummaryCard,
  OrderItems,
  OrderCustomer,
  OrderTimeline,
  OrderActions,
  OrderMetadata,
  type OrderTimelineEvent,
} from '@/shared/commerce';
import { OrderStatus } from '@/services/order';
import { AppRole } from '@/services/user';
import { useSessionStore } from '@/shared/stores/session.store';
import { hasRequiredRole } from '@/shared/config/nav';
import {
  useOrderQuery,
  useCancelOrderMutation,
  useDeleteOrderMutation,
} from '../api/orders.queries';
import {
  useOrderRealtimeUpdates,
  type OrderStatusChangedEvent,
} from '../hooks/useOrderRealtimeUpdates';
import { EditOrderOwnerInfoForm } from './EditOrderOwnerInfoForm';
import { EditOrderItemsForm } from './EditOrderItemsForm';

/** Only Pending or Cancelled orders may be hard-deleted — see DeleteOrder.cs. */
const DELETABLE_STATUSES = new Set<OrderStatus>([OrderStatus.Pending, OrderStatus.Cancelled]);

export function OrderDetailPage({ orderId }: { orderId: string }) {
  const t = useTranslations('orders.detail');
  const tNav = useTranslations('nav');
  const router = useRouter();
  const { data: order, isLoading } = useOrderQuery(orderId);
  const cancelMutation = useCancelOrderMutation();
  const deleteMutation = useDeleteOrderMutation();
  const isAdmin = hasRequiredRole(useSessionStore((s) => s.user?.roles) ?? [], [AppRole.Admin]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [editOwnerInfoOpen, setEditOwnerInfoOpen] = useState(false);
  const [editItemsOpen, setEditItemsOpen] = useState(false);
  const [liveEvents, setLiveEvents] = useState<OrderTimelineEvent[]>([]);

  const handleRealtimeEvent = useCallback(
    (event: OrderStatusChangedEvent) => {
      if (event.orderId !== orderId) return;
      setLiveEvents((prev) => [
        ...prev,
        {
          status: event.status,
          timestamp: event.timestamp,
          operator: event.operator,
          message: event.message,
        },
      ]);
    },
    [orderId],
  );
  useOrderRealtimeUpdates(handleRealtimeEvent);

  if (isLoading) {
    return <AppLoading />;
  }

  if (!order) {
    return <AppEmpty title={t('notFound')} />;
  }

  async function handleCancel() {
    try {
      await cancelMutation.mutateAsync(orderId);
      toast.success(t('cancelSuccess'));
      setConfirmOpen(false);
    } catch {
      // Order may already be cancelled/completed — the Order service returns
      // 400 for that (see docs/backend/order/README.md); shown as a normal error.
      toast.error(t('cancelError'));
    }
  }

  async function handleDelete() {
    try {
      await deleteMutation.mutateAsync(orderId);
      toast.success(t('deleteSuccess'));
      router.push('/orders');
    } catch {
      // 400 (order is Confirmed/Completed) or 404 — shown as a normal error.
      toast.error(t('deleteError'));
      setDeleteConfirmOpen(false);
    }
  }

  return (
    <div className="space-y-4">
      <EntityDetailHeader
        breadcrumbItems={[
          { label: tNav('dashboard'), href: '/' },
          { label: tNav('items.orders'), href: '/orders' },
          { label: order.id },
        ]}
        title={t('title', { id: order.id })}
        actions={
          <>
            <OrderActions onCancel={() => setConfirmOpen(true)} />
            {isAdmin && DELETABLE_STATUSES.has(order.status) ? (
              <DeleteButton onClick={() => setDeleteConfirmOpen(true)}>
                {t('deleteTrigger')}
              </DeleteButton>
            ) : null}
            <AuditTrailButton service="Order" entityId={order.id} />
          </>
        }
      />

      <OrderSummaryCard order={order} />

      <AppTabs defaultValue="products">
        <AppTabsList>
          <AppTabsTrigger value="products">{t('tabs.products')}</AppTabsTrigger>
          <AppTabsTrigger value="customer">{t('tabs.customer')}</AppTabsTrigger>
          <AppTabsTrigger value="timeline">{t('tabs.timeline')}</AppTabsTrigger>
          <AppTabsTrigger value="metadata">{t('tabs.metadata')}</AppTabsTrigger>
        </AppTabsList>

        <AppTabsContent value="products" className="space-y-3">
          <OrderItems items={order.items ?? []} />
          {order.status === OrderStatus.Pending ? (
            <SecondaryButton onClick={() => setEditItemsOpen(true)}>
              {t('editItems.trigger')}
            </SecondaryButton>
          ) : null}
        </AppTabsContent>

        <AppTabsContent value="customer" className="space-y-3">
          <OrderCustomer
            customerId={order.customerId}
            customerName={order.customerName}
            customerPhone={order.customerPhone}
          />
          {order.status === OrderStatus.Pending || order.status === OrderStatus.Confirmed ? (
            <SecondaryButton onClick={() => setEditOwnerInfoOpen(true)}>
              {t('editOwnerInfo.trigger')}
            </SecondaryButton>
          ) : null}
        </AppTabsContent>

        <AppTabsContent value="timeline">
          <OrderTimeline currentStatus={order.status} events={liveEvents} />
        </AppTabsContent>

        <AppTabsContent value="metadata">
          <OrderMetadata order={order} />
        </AppTabsContent>
      </AppTabs>

      <AppModal
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t('cancelConfirmTitle')}
        description={t('cancelConfirmDescription')}
        footer={
          <>
            <CancelButton onClick={() => setConfirmOpen(false)}>
              {t('cancelConfirmDismiss')}
            </CancelButton>
            <DeleteButton onClick={handleCancel} loading={cancelMutation.isPending}>
              {t('cancelConfirmConfirm')}
            </DeleteButton>
          </>
        }
      />

      <AppModal
        open={editOwnerInfoOpen}
        onOpenChange={setEditOwnerInfoOpen}
        title={t('editOwnerInfo.title')}
      >
        <EditOrderOwnerInfoForm
          orderId={order.id}
          defaultValues={{
            customerPhone: order.customerPhone,
            shippingAddress: order.shippingAddress ?? '',
          }}
          onDone={() => setEditOwnerInfoOpen(false)}
        />
      </AppModal>

      <AppModal open={editItemsOpen} onOpenChange={setEditItemsOpen} title={t('editItems.title')}>
        <EditOrderItemsForm
          orderId={order.id}
          items={order.items ?? []}
          onDone={() => setEditItemsOpen(false)}
        />
      </AppModal>

      <AppModal
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title={t('deleteConfirmTitle')}
        description={t('deleteConfirmDescription')}
        footer={
          <>
            <CancelButton onClick={() => setDeleteConfirmOpen(false)}>
              {t('deleteConfirmDismiss')}
            </CancelButton>
            <DeleteButton onClick={handleDelete} loading={deleteMutation.isPending}>
              {t('deleteConfirmConfirm')}
            </DeleteButton>
          </>
        }
      />
    </div>
  );
}
