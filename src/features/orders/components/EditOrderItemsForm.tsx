'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Controller, useFieldArray } from 'react-hook-form';
import { useQueries, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { X } from 'lucide-react';
import { Label } from '@/components/ui/label';
import {
  AppInput,
  AppSelect,
  AppSearchBox,
  AppLoading,
  SubmitButton,
  CancelButton,
  CreateButton,
  IconButton,
  toast,
} from '@/shared/ui';
import { useAppForm, Form } from '@/shared/forms';
import { getProduct, type ProductVariationResponse } from '@/services/product';
import { useSearchProductsQuery, productKeys } from '@/features/products';
import type { GetOrderItemResponse } from '@/services/order';
import {
  editOrderItemsSchema,
  MAX_ORDER_ITEMS,
  type EditOrderItemsFormValues,
} from '../orders.schema';
import { useUpdateOrderMutation } from '../api/orders.queries';

export interface EditOrderItemsFormProps {
  orderId: string;
  items: GetOrderItemResponse[];
  onDone: () => void;
}

function resolveDefaultVariationId(variations: ProductVariationResponse[] | undefined): string {
  if (!variations || variations.length === 0) return '';
  return variations.find((v) => v.isDefault)?.id ?? variations[0].id;
}

/**
 * PUT /orders/{orderId} replaces the item list wholesale and requires a
 * `variationId` per item — but GetOrder's response never carries one (see
 * docs/tasks/2026-07-27/Task3_order-edit-missing-item-update-and-delete.md),
 * so existing lines can't be pre-filled from the order itself. Each
 * productId is re-resolved via `getProduct` and defaulted to that product's
 * `isDefault` variation; the admin can override it per row if that guess is
 * wrong for what the customer actually ordered.
 */
export function EditOrderItemsForm({ orderId, items, onDone }: EditOrderItemsFormProps) {
  const t = useTranslations('orders.detail.editItems');
  const tCommon = useTranslations('common.actions');
  const updateMutation = useUpdateOrderMutation();

  const initialProductIds = useMemo(
    () => Array.from(new Set(items.map((item) => item.productId))),
    [items],
  );
  const initialProductQueries = useQueries({
    queries: initialProductIds.map((id) => ({
      queryKey: productKeys.detail(id),
      queryFn: () => getProduct(id),
    })),
  });
  const initialLoading = initialProductQueries.some((q) => q.isLoading);

  // --- "Add item" picker: search products, pick a variation, append a row ---
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerProductId, setPickerProductId] = useState<string | undefined>(undefined);
  const [pickerVariationId, setPickerVariationId] = useState<string | undefined>(undefined);
  const { data: pickerResults } = useSearchProductsQuery({
    search: pickerSearch,
    page: 1,
    pageSize: 5,
  });
  const pickerProductQuery = useQuery({
    queryKey: productKeys.detail(pickerProductId ?? ''),
    queryFn: () => getProduct(pickerProductId ?? ''),
    enabled: Boolean(pickerProductId),
  });
  const pickerProduct = pickerProductQuery.data;

  /** Derived, not stored — combines the initial batch fetch with whatever product the "add item" picker currently has selected. */
  const variationsByProduct = useMemo(() => {
    const map: Record<string, ProductVariationResponse[]> = {};
    initialProductIds.forEach((id, index) => {
      const data = initialProductQueries[index]?.data;
      if (data) map[id] = data.variations ?? [];
    });
    if (pickerProductId && pickerProduct) {
      map[pickerProductId] = pickerProduct.variations ?? [];
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialProductIds, initialLoading, pickerProductId, pickerProduct]);

  const form = useAppForm<EditOrderItemsFormValues>({
    schema: editOrderItemsSchema,
    defaultValues: { items: [] },
  });
  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: 'items',
  });

  const initialized = useRef(false);
  useEffect(() => {
    if (initialized.current || initialLoading) return;
    initialized.current = true;
    replace(
      items.map((item) => ({
        productId: item.productId,
        productName: item.productName,
        variationId: resolveDefaultVariationId(variationsByProduct[item.productId]),
        quantity: String(item.quantity),
        discount: item.discount ? String(item.discount) : '',
      })),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLoading, variationsByProduct]);

  function handleAddItem() {
    if (!pickerProductId || !pickerVariationId || !pickerProduct) return;
    append({
      productId: pickerProductId,
      productName: pickerProduct.name,
      variationId: pickerVariationId,
      quantity: '1',
      discount: '',
    });
    setPickerProductId(undefined);
    setPickerVariationId(undefined);
    setPickerSearch('');
  }

  async function handleSubmit(values: EditOrderItemsFormValues) {
    try {
      await updateMutation.mutateAsync({ orderId, values });
      toast.success(t('success'));
      onDone();
    } catch {
      // 400 (order no longer Pending, product not orderable, or insufficient stock) — normal error.
      toast.error(t('error'));
    }
  }

  if (initialLoading) {
    return <AppLoading />;
  }

  const itemsError = form.formState.errors.items?.message;

  return (
    <Form form={form} onSubmit={handleSubmit} className="space-y-4">
      <div className="max-h-80 space-y-3 overflow-y-auto pr-2">
        {fields.map((field, index) => {
          const productId = form.watch(`items.${index}.productId`);
          const productName = form.watch(`items.${index}.productName`);
          const variationOptions = (variationsByProduct[productId] ?? []).map((v) => ({
            value: v.id,
            label: v.name ?? v.sku ?? v.id,
          }));
          return (
            <div key={field.id} className="space-y-2 rounded-md border p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium">{productName || productId}</p>
                <IconButton
                  type="button"
                  aria-label={tCommon('delete')}
                  disabled={fields.length <= 1}
                  onClick={() => remove(index)}
                >
                  <X className="size-4" />
                </IconButton>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Controller
                  control={form.control}
                  name={`items.${index}.variationId` as const}
                  render={({ field: f, fieldState }) => (
                    <div className="space-y-1.5">
                      <Label>{t('variation')}</Label>
                      <AppSelect
                        options={variationOptions}
                        value={f.value || undefined}
                        onValueChange={f.onChange}
                        placeholder={t('selectVariation')}
                      />
                      {fieldState.error ? (
                        <p role="alert" className="text-destructive text-xs">
                          {fieldState.error.message}
                        </p>
                      ) : null}
                    </div>
                  )}
                />
                <Controller
                  control={form.control}
                  name={`items.${index}.quantity` as const}
                  render={({ field: f, fieldState }) => (
                    <div className="space-y-1.5">
                      <Label>{t('quantity')}</Label>
                      <AppInput type="number" min={1} {...f} aria-invalid={!!fieldState.error} />
                      {fieldState.error ? (
                        <p role="alert" className="text-destructive text-xs">
                          {fieldState.error.message}
                        </p>
                      ) : null}
                    </div>
                  )}
                />
                <Controller
                  control={form.control}
                  name={`items.${index}.discount` as const}
                  render={({ field: f }) => (
                    <div className="space-y-1.5">
                      <Label>{t('discount')}</Label>
                      <AppInput type="number" min={0} {...f} />
                    </div>
                  )}
                />
              </div>
            </div>
          );
        })}
      </div>

      {itemsError ? (
        <p role="alert" className="text-destructive text-sm">
          {itemsError}
        </p>
      ) : null}

      <div className="space-y-2 border-t pt-3">
        <Label>{t('addItem')}</Label>
        <AppSearchBox onValueChange={setPickerSearch} placeholder={t('searchPlaceholder')} />
        <div className="flex flex-wrap gap-2">
          {(pickerResults?.items ?? []).map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => {
                setPickerProductId(product.id);
                setPickerVariationId(undefined);
              }}
              className="hover:bg-accent data-[selected=true]:border-primary rounded-md border px-3 py-1.5 text-sm"
              data-selected={pickerProductId === product.id}
            >
              {product.name ?? product.code ?? product.id}
            </button>
          ))}
        </div>
        {pickerProductId && pickerProduct ? (
          <div className="flex items-end gap-2">
            <div className="flex-1 space-y-1.5">
              <Label>{t('variation')}</Label>
              <AppSelect
                options={(pickerProduct.variations ?? []).map((v) => ({
                  value: v.id,
                  label: v.name ?? v.sku ?? v.id,
                }))}
                value={pickerVariationId}
                onValueChange={setPickerVariationId}
                placeholder={t('selectVariation')}
              />
            </div>
            <CreateButton
              type="button"
              onClick={handleAddItem}
              disabled={!pickerVariationId || fields.length >= MAX_ORDER_ITEMS}
            >
              {t('addButton')}
            </CreateButton>
          </div>
        ) : null}
      </div>

      <div className="flex justify-end gap-2 border-t pt-2">
        <CancelButton type="button" onClick={onDone}>
          {tCommon('cancel')}
        </CancelButton>
        <SubmitButton>{tCommon('save')}</SubmitButton>
      </div>
    </Form>
  );
}
