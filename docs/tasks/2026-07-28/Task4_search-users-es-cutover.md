# Task 4: Update User Search UI for Elasticsearch-Backed Endpoint

**Status:** Not started (planning only — paired with SimpleShop's Task 10, `2026-07-28/Task10_cutover-searchusers-to-elasticsearch.md`)
**Category:** Frontend

## Objective

Keep the admin Users page's search/filter UI working once `POST /users/search` moves to an Elasticsearch-backed query — update only if the request/response contract actually changes; if SimpleShop Task 10 keeps the same `CriteriaRequest` shape, this task may turn out to require zero code changes (confirm either way, don't assume).

## Current state (grounded findings)

- `src/features/users/components/UsersPage.tsx`'s `UserRoleTable` (lines 47-172): free-text keyword box (placeholder "Search by name, email, or username…"), a phone prefix/suffix filter (`FilterPanel`, text input + `sw`/`ew` `AppSelect`), and a role tab (`Admin`/`Normal User`).
- `src/features/users/api/users.queries.ts:34-59` (`useUsersSearchQuery`) builds a `CriteriaRequest — { keyword, filters: [role filter, optional phone filter], page, pageSize }` — POSTs via `searchUsers()` (`src/services/user/search-users.ts:27-31`) to `POST /api/user/users/search`.
- `src/services/shared/criteria-request.ts` — the generic `CriteriaRequest`/`CriteriaFilter`/`CriteriaSort` shape shared by every `POST /{resource}/search` endpoint in this frontend (Users, Orders, Warehouses, Inventories) — if SimpleShop Task 10 keeps `SearchUsers`'s request shape as a `CriteriaRequest` (recommended, since it's this frontend's established convention across every search screen), no frontend contract change is needed at all.
- No sort control exists in the current UI despite the backend supporting sorting on `userName/email/status/createdAt` (per the existing doc comment in `search-users.ts:23-25`) — out of scope for this task unless the ES cutover changes what's sortable.

## Scope

- **First step: confirm whether SimpleShop Task 10 changed the request/response contract at all.** If not (most likely outcome, since `CriteriaRequest` is designed to be storage-agnostic), this task closes with no code changes, just a verification note.
- If the contract did change (e.g. new filterable fields, a `middleName`-aware keyword search that needs a UI hint, or removed support for something): update `users.queries.ts`'s request-building logic and/or `UsersPage.tsx`'s filter controls to match.
- If `MiddleName` becomes independently searchable/filterable (not just folded into the free-text keyword box), consider whether the search placeholder text (`users.json:4`, "Search by name, email, or username…") needs updating to reflect that middle names are also matched — likely no UI change needed since it already says "name" generically.

## Dependencies

- **Depends on:** SimpleShop Task 10 (must know the final contract before this task can be scoped precisely — this file should be revisited once that task's outcome is known, not implemented speculatively).
- **Blocks:** nothing else.

## Estimated complexity

Unknown until SimpleShop Task 10 lands — likely Small (verification only) or Medium (if the contract shape changed).

## Risks

- Implementing changes here before SimpleShop Task 10's contract is finalized risks building against a moving target — wait for that task's completion, don't speculate on its exact shape.

## Completion checklist

- [ ] SimpleShop Task 10's final `SearchUsers` contract reviewed
- [ ] Confirmed whether any frontend change is actually needed
- [ ] If needed: `users.queries.ts`/`UsersPage.tsx` updated and manually tested against the real ES-backed endpoint
- [ ] Manual test: existing phone prefix/suffix search and role-tab filtering still work correctly post-cutover (regression check — these were delivered in the 2026-07-22/2026-07-27 task folders and must not regress)
