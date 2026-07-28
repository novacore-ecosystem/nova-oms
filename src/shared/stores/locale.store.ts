import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_LOCALE, LOCALE_COOKIE_NAME } from '@/shared/lib/constants';

/**
 * Current locale. Minimal by design — next-intl owns message resolution;
 * this store just lets non-React code (e.g. the Axios client's Accept-Language
 * header) read the active locale without a hook. See docs/frontend/i18n.md.
 *
 * `setLocale` also writes the `NEXT_LOCALE` cookie so `src/i18n/request.ts`
 * (server-side, no access to this client-only/localStorage-backed store) can
 * resolve the same locale for message/SSR rendering. Callers must trigger a
 * router refresh afterward for the new server-rendered messages to take effect.
 */
interface LocaleState {
  locale: string;
  setLocale: (locale: string) => void;
}

export const useLocaleStore = create<LocaleState>()(
  persist(
    (set) => ({
      locale: DEFAULT_LOCALE,
      setLocale: (locale) => {
        document.cookie = `${LOCALE_COOKIE_NAME}=${locale}; path=/; max-age=31536000; SameSite=Lax`;
        set({ locale });
      },
    }),
    { name: 'simpleshopui-locale' },
  ),
);
