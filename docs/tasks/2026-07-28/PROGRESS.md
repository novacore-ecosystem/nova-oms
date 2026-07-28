# Progress — 2026-07-28

Status legend: `[ ]` not started · `[~]` in progress · `[b]` blocked · `[x]` done

Source: paired with the SimpleShop backend repo's planning-only epic, "User Service Search, Elasticsearch, Localization & Cache Layer" (`SimpleShop/docs/tasks/2026-07-28/00-architecture-and-plan.md`). SimpleShop's backend Tasks 1-16 and 18 landed the same day, unblocking Tasks 1-4 and 6-7 from this side. All 7 frontend tasks implemented same day, including Task 5 (team decided to pursue it now rather than defer).

- [x] Task 1 — Add MiddleName to User admin forms (`Task1_middlename-user-forms.md`) — done: `middleName` optional field added to `users.schema.ts`, `CreateUserForm`/`EditUserForm`.
- [x] Task 2 — Add MiddleName to Register flow (`Task2_middlename-register-flow.md`) — done: `middleName` optional field added to `auth.schema.ts`, `RegisterForm`, `RegisterRequest`.
- [x] Task 3 — Update types + adopt server DisplayName (`Task3_middlename-and-displayname-types.md`) — done: `middleName`/`displayName` added to `services/user/*.ts` response types; `toSessionUser()` and `UsersPage.tsx`'s name column now use server `displayName` directly instead of client-side concatenation.
- [x] Task 4 — Update User search UI for Elasticsearch-backed endpoint (`Task4_search-users-es-cutover.md`) — verified: `CriteriaRequest` shape unchanged, and `users.queries.ts` never filtered on `firstName`/`lastName` individually (only `role`/`phone`), so zero code changes needed. Search-doc comment updated to reflect ES-backed keyword semantics.
- [x] Task 5 — Locale switcher UI (`Task5_locale-switcher-ui-followup.md`) — done: added `vi` locale (full message-bundle translation, key-parity-checked), a `LocaleSwitcher` dropdown in `Topbar`, cookie-based (`NEXT_LOCALE`) server-side locale resolution in `src/i18n/request.ts` replacing the hardcoded default, and dynamic `<html lang>`. Note: this makes every route dynamically rendered (`cookies()` access in `getRequestConfig`) — acceptable for this authenticated dashboard, but worth knowing.
- [x] Task 6 — Update backend-User mirror doc (`Task6_backend-user-readme-sync.md`) — done, completed from the backend side.
- [x] Task 7 — Add i18n message labels for MiddleName (`Task7_i18n-message-labels.md`) — done: `fields.middleName` added to `en/users.json`, `register.middleName` added to `en/auth.json`.

## Key finding: the locale wire mechanism already works

`src/shared/lib/api/client.ts:23` already sends `Accept-Language` on every request, from `useLocaleStore` (`locale.store.ts`). Nobody ever calls `setLocale` anywhere in the codebase, and `SUPPORTED_LOCALES` has exactly one entry (`'en'`) — so the header always carries `"en"` today. The backend's locale-header support (SimpleShop Task 4) needs **no** frontend change to function; only Task 5 (locale switcher UI, optional) would let a real user ever exercise a non-default locale.

## Cross-repo pairing

See `SimpleShop/docs/tasks/2026-07-28/PROGRESS.md` for the 18 backend tasks these 7 frontend tasks pair against.
