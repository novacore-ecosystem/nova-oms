'use client';

import { useTranslations } from 'next-intl';
import { AppSelect } from '@/shared/ui';
import type { ProductVariationResponse } from '@/services/product';

export interface VariantSelectorProps {
  variations: ProductVariationResponse[];
  value?: string;
  onChange: (variationId: string) => void;
  /** Variation ids the caller has locally discovered are out of stock since this data loaded (e.g. an Add Cart rejection) — merged with each variation's own `availableStock`. */
  additionalOutOfStockIds?: ReadonlySet<string>;
}

/**
 * Hides variations whose free-text `status` is "Inactive"/"Discontinued" —
 * a presentation choice for a customer-facing picker, not an invented backend
 * rule. Variations with a null status are treated as available. See
 * docs/backend/product/README.md for the status field itself.
 *
 * Out-of-stock variations (availableStock === 0) stay visible but are
 * disabled in the option list — not filtered out — so the user can see they
 * exist without being able to select one. `availableStock === null` means
 * Inventory Service was unreachable (fail-open on the backend), which is
 * treated as available rather than blocking selection on an unknown.
 */
export function VariantSelector({
  variations,
  value,
  onChange,
  additionalOutOfStockIds,
}: VariantSelectorProps) {
  const t = useTranslations('commerce.variantSelector');
  const available = variations.filter(
    (v) => v.status !== 'Inactive' && v.status !== 'Discontinued',
  );

  if (available.length === 0) {
    return <p className="text-muted-foreground text-sm">{t('unavailable')}</p>;
  }

  const options = available.map((v) => {
    const outOfStock = v.availableStock === 0 || additionalOutOfStockIds?.has(v.id);
    const label = `${v.name ?? v.sku ?? v.id} — ${v.price.toFixed(2)}`;
    return {
      value: v.id,
      label: outOfStock ? `${label} (${t('outOfStock')})` : label,
      disabled: outOfStock,
    };
  });

  return (
    <AppSelect
      options={options}
      value={value}
      onValueChange={onChange}
      placeholder={t('placeholder')}
    />
  );
}
