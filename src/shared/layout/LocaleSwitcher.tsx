'use client';

import { Languages } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import {
  AppDropdown,
  AppDropdownTrigger,
  AppDropdownContent,
  AppDropdownItem,
  IconButton,
} from '@/shared/ui';
import { SUPPORTED_LOCALES } from '@/shared/lib/constants';
import { useLocaleStore } from '@/shared/stores/locale.store';

export function LocaleSwitcher() {
  const t = useTranslations('common.locale');
  const router = useRouter();
  const locale = useLocaleStore((s) => s.locale);
  const setLocale = useLocaleStore((s) => s.setLocale);

  function handleSelect(next: string) {
    if (next === locale) return;
    setLocale(next);
    // Messages are resolved server-side from the NEXT_LOCALE cookie
    // (src/i18n/request.ts) — refresh so the new locale's messages render.
    router.refresh();
  }

  return (
    <AppDropdown>
      <AppDropdownTrigger asChild>
        <IconButton aria-label={t('label')}>
          <Languages />
        </IconButton>
      </AppDropdownTrigger>
      <AppDropdownContent align="end">
        {SUPPORTED_LOCALES.map((code) => (
          <AppDropdownItem
            key={code}
            onSelect={() => handleSelect(code)}
            data-active={code === locale}
          >
            {t(code)}
          </AppDropdownItem>
        ))}
      </AppDropdownContent>
    </AppDropdown>
  );
}
