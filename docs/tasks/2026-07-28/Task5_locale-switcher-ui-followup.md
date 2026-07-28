# Task 5: Locale Switcher UI (Optional Follow-up, Not Blocking)

**Status:** Done (2026-07-28) — team decided to pursue now
**Category:** Frontend

## Objective

Document the actual gap that would let a user choose a non-default locale — separate from the backend's locale-header support (SimpleShop Task 4), which already works end-to-end today without any frontend change.

## Current state (grounded findings — this is the most important finding of the whole frontend audit)

- **The wire mechanism already exists and already works**: `src/shared/lib/api/client.ts:23` unconditionally sends `Accept-Language` on every request, sourced from `useLocaleStore.getState().locale` (`src/shared/stores/locale.store.ts`). The backend (once SimpleShop Task 4 ships) will correctly read this header on every call.
- **But nothing ever changes the store's value.** Confirmed via repo-wide grep: `setLocale` (`useLocaleStore`'s setter) is referenced in exactly two places — the store's own definition and the API client that reads it. **Zero calls to `setLocale` anywhere else in the codebase.** There is no locale-switcher component anywhere (grepped `LocaleSwitcher`/`LanguageSwitcher`/`language-switcher`, zero results), no `middleware.ts` for URL-prefix or cookie-based locale negotiation, and `SUPPORTED_LOCALES` (`src/shared/lib/constants.ts:6-7`) currently lists exactly one locale: `['en']`.
- `src/i18n/request.ts:30-56` hardcodes `locale: DEFAULT_LOCALE` — confirmed intentional per its own comment ("Single-locale request config (no URL-prefixed routing yet)") and `docs/decisions/0008-i18n-strategy.md` (ADR: "locale-ready from day one, single locale ships" — i.e., this gap was always the known, deferred second half of the plan, not an oversight this task is "discovering").
- **Practical consequence for the backend epic**: the vi-VN `DisplayName` ordering (SimpleShop Task 5) will never be exercised by real production traffic until this gap is closed — it can only be tested by manually setting an `Accept-Language: vi-VN` header (e.g. via a test/curl), not by any real user action in the shipped product today.

## Scope (if the team decides to pursue it — not this task's call to make unilaterally)

- A UI locale switcher (e.g. in `Topbar`/`Sidebar`, alongside the existing `ThemeToggle`) calling `useLocaleStore.getState().setLocale(...)`.
- A second entry in `SUPPORTED_LOCALES` (e.g. `'vi'` or `'vi-VN'`) plus a corresponding message bundle under `src/i18n/messages/vi/` (mirroring the existing `en/` structure).
- Updating `src/i18n/request.ts` to resolve the active locale from the store/cookie instead of the hardcoded `DEFAULT_LOCALE` constant.

## Dependencies

- **Depends on:** a product decision on whether multi-locale UI is actually wanted now, versus just backend readiness for it (which SimpleShop Task 4/5 already provide regardless).
- **Blocks:** nothing in the current epic — SimpleShop's locale work is fully testable and functional without this task; it only affects whether _real users_ ever get a non-English experience.

## Estimated complexity

Medium (new UI component + a second full message bundle + i18n config change) — but explicitly out of this epic's required scope; sizing is here only so the team can weigh it if they choose to pursue it.

## Risks

- None to the current epic if left undone — flagging this only so the team makes an informed, explicit choice rather than assuming locale support "already works" just because the header is being sent.

## What was implemented

- `src/shared/lib/constants.ts`: `SUPPORTED_LOCALES` now `['en', 'vi']`; added `LOCALE_COOKIE_NAME = 'NEXT_LOCALE'`.
- `src/i18n/messages/vi/*.json`: full Vietnamese translation of all 20 message namespaces, key-parity-checked against `en/`.
- `src/shared/stores/locale.store.ts`: `setLocale` now also writes the `NEXT_LOCALE` cookie (in addition to its existing localStorage persistence) so the server-rendered `getRequestConfig` can see it — the store itself has no server access.
- `src/i18n/request.ts`: no longer hardcodes `DEFAULT_LOCALE` — reads the `NEXT_LOCALE` cookie via `next/headers`'s `cookies()`, falling back to `DEFAULT_LOCALE` when unset/unsupported, and selects the matching locale's message set.
- `src/shared/layout/LocaleSwitcher.tsx` (new): dropdown in `Topbar`, alongside `ThemeToggle`, listing `SUPPORTED_LOCALES`; calls `setLocale` then `router.refresh()` so the newly cookie-selected locale's server-rendered messages take effect immediately.
- `src/app/layout.tsx`: `<html lang>` now reads the resolved locale via `getLocale()` instead of being hardcoded to `"en"`.
- `en/common.json` / `vi/common.json`: added `locale.label`/`locale.en`/`locale.vi` labels for the switcher itself.

**Trade-off surfaced during implementation:** reading `cookies()` in `getRequestConfig` opts every route into dynamic (server-rendered per-request) rendering — `next build`'s route table now shows all routes as `ƒ` (dynamic) instead of a mix of `○`/`ƒ`. Acceptable here since this is an authenticated admin dashboard where most routes were already effectively dynamic behind auth guards, but worth knowing if a future push toward more static rendering is planned.

## Completion checklist

- [x] **Team decision recorded**: pursue now
- [x] Locale switcher component built, wired to `useLocaleStore.setLocale`
- [x] Second locale added to `SUPPORTED_LOCALES` + message bundle
- [x] `src/i18n/request.ts` reads the active locale dynamically instead of the hardcoded default
- [x] Manually verified via curl against the dev server: `NEXT_LOCALE=vi` cookie flips both `<html lang>` and rendered message text (e.g. login page's "Sign in to your SimpleShopUI account" → "Đăng nhập vào tài khoản")
