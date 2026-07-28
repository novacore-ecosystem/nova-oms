# Task 5: Locale Switcher UI (Optional Follow-up, Not Blocking)

**Status:** Not started (planning only) — **explicitly optional / product decision needed, not required for the backend epic to function**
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

## Completion checklist

- [ ] **Team decision recorded**: pursue now, defer, or explicitly decline
- [ ] (If pursued) Locale switcher component built, wired to `useLocaleStore.setLocale`
- [ ] (If pursued) Second locale added to `SUPPORTED_LOCALES` + message bundle
- [ ] (If pursued) `src/i18n/request.ts` reads the active locale dynamically instead of the hardcoded default
