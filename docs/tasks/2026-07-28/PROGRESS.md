# Progress — 2026-07-28

Status legend: `[ ]` not started · `[~]` in progress · `[b]` blocked · `[x]` done

Source: paired with the SimpleShop backend repo's planning-only epic, "User Service Search, Elasticsearch, Localization & Cache Layer" (`SimpleShop/docs/tasks/2026-07-28/00-architecture-and-plan.md`). Read-only frontend impact analysis performed initially; SimpleShop's backend Tasks 1-16 and 18 landed the same day, unblocking Task 6 (documentation) from this side. Tasks 1-4 (actual UI/type code changes) remain not started — this session only updated the backend-mirror doc, not the frontend application code.

- [b] Task 1 — Add MiddleName to User admin forms (`Task1_middlename-user-forms.md`) — backend Task 2 has shipped; still not started on this side
- [b] Task 2 — Add MiddleName to Register flow (`Task2_middlename-register-flow.md`) — backend Task 3 has shipped; still not started on this side
- [b] Task 3 — Update types + adopt server DisplayName (`Task3_middlename-and-displayname-types.md`) — backend Tasks 2, 5 have shipped; still not started on this side
- [b] Task 4 — Update User search UI for Elasticsearch-backed endpoint (`Task4_search-users-es-cutover.md`) — backend Task 10 has shipped (contract unchanged); still not started/verified on this side
- [ ] Task 5 — Locale switcher UI — **explicitly optional, needs a product decision, not required for the backend epic** (`Task5_locale-switcher-ui-followup.md`)
- [x] Task 6 — Update backend-User mirror doc (`Task6_backend-user-readme-sync.md`) — done, completed from the backend side.
- [ ] Task 7 — Add i18n message labels for MiddleName (`Task7_i18n-message-labels.md`) — no blocker, can land early

## Key finding: the locale wire mechanism already works

`src/shared/lib/api/client.ts:23` already sends `Accept-Language` on every request, from `useLocaleStore` (`locale.store.ts`). Nobody ever calls `setLocale` anywhere in the codebase, and `SUPPORTED_LOCALES` has exactly one entry (`'en'`) — so the header always carries `"en"` today. The backend's locale-header support (SimpleShop Task 4) needs **no** frontend change to function; only Task 5 (locale switcher UI, optional) would let a real user ever exercise a non-default locale.

## Cross-repo pairing

See `SimpleShop/docs/tasks/2026-07-28/PROGRESS.md` for the 18 backend tasks these 7 frontend tasks pair against.
