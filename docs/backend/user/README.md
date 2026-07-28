# Backend: User Service

**Purpose:** What the User Service exposes and how `src/services/user` maps to it.

**Scope:** This service's contract only.

**Related documents:** [backend/README.md](../README.md), [backend/feature-mapping.md](../feature-mapping.md), [backend/coverage-report.md](../coverage-report.md), `src/services/user/`

**When to read:** Building User Management (Phase 4) or anywhere user profile data is needed.

**When to ignore:** Any work not touching user profiles.

---

## Purpose

User profile management — separate from Auth (which owns credentials/session); shares identity via `UserId`. Roles are cached from the Auth service, not owned here.

## Base path

`/api/user`.

## Auth requirements

Not explicitly stated per-endpoint beyond general platform auth; `CreateUser` requires `X-Correlation-Id` (sent globally, see [services/api-layer.md](../../services/api-layer.md)). Role-granting rules are documented in prose: "Root may grant Admin or User; Admin may only grant User" — enforced server-side.

## Locale

Since 2026-07-28, every response's `displayName` field (see DTOs below) is formatted server-side per the caller's locale, read from the standard `Accept-Language` header — **this repo's shared Axios client (`src/shared/lib/api/client.ts`) already sends this header on every request** (sourced from `useLocaleStore`), so no frontend change was needed for the wire mechanism to work. It resolves to `"en"` in practice today, since no locale switcher UI exists yet (`SUPPORTED_LOCALES` has one entry) — see `docs/tasks/2026-07-28/Task5_locale-switcher-ui-followup.md` for that separate, optional follow-up.

## Endpoints

| Operation               | Method & Path                  | Client function                                             |
| ----------------------- | ------------------------------ | ----------------------------------------------------------- |
| Create user             | `POST /profiles`               | `createUser(request)`                                       |
| Get user                | `GET /profiles/{userId}`       | `getUser(userId)`                                           |
| Get current user detail | `GET /profiles/current/detail` | `getUserDetail()`                                           |
| Update user             | `PUT /profiles/{userId}`       | `updateUser(userId, request)` — `Promise<void>`             |
| Search users            | `POST /users/search`           | `searchUsers(request)`                                      |
| Rebuild search index    | `POST /users/search/rebuild`   | (admin/internal tooling only — no frontend client expected) |

`POST /users/search` — admin/root only, paginated/filterable/sortable, **Elasticsearch-backed since 2026-07-28** (previously Postgres). Confirmed from backend source (`User.API/Endpoints/SearchUsers.cs`, `docs/reference/search.md#user-search`). Request/response shape (`CriteriaRequest`/`CriteriaFilter`/`CriteriaSort`) is unchanged, so the existing `searchUsers()` client and `useUsersSearchQuery` need no code change unless the team wants to expose new capability. What changed server-side:

- `keyword` now matches full name (first/middle/last combined), case-insensitive, **accent-insensitive**, and **word-order-insensitive** (e.g. "Van A" and "Nguyen Van A" both match) — a strict improvement over the old per-field search.
- **`firstName`/`lastName` are no longer individually filterable** — use `keyword` instead (it now also covers `middleName`, which individual filters never did).
- Still supported: `status` (`eq`/`ne`/`in`/`nin`), `phone` (`sw`/`ew` prefix/suffix), `role` (`eq`/`ne`, array-contains). `userName`/`email`/`createdAt`/`updatedAt` are sortable but no longer individually filterable (use `keyword` for name/email/username matching instead).
- Response item still includes `roles: string[] | null` (unchanged — denormalized write-once snapshot).

## Request/response DTOs

`CreateUserRequest`, `UpdateUserRequest` gained an optional `middleName: string` field (2026-07-28) — same optionality/validation style as `firstName`/`lastName` but not required. `CreateUserResponse`, `GetUserResponse`, `GetUserDetailResponse`, `SearchUsersItemResponse` gained `middleName: string` and **`displayName: string`** (server-computed, locale-aware — see "Locale" above; replaces any client-side `firstName + ' ' + lastName` concatenation, e.g. `toSessionUser()`'s fallback chain and the admin Users list's name column — see `docs/tasks/2026-07-28/Task3_middlename-and-displayname-types.md` in this repo for the frontend-side follow-up). All response DTOs still include `roles: string[] | null`, cached from Auth / denormalized at creation. See `src/services/user/`.

## Pagination style

Page-based (`page`/`pageSize`, response wrapped in `BackendPaginatedResult`), same convention as every other paginated list in this codebase — see `POST /users/search` above.

## Error responses

Prose-only: 400 (invalid request / validation / duplicate email or username), 404 (not found), 500 (creation/retrieval/update failed). No formal error schema.

## Known limitations / TODOs

- [ ] **Route/prose mismatch on `GetUserDetail`.** The endpoint's actual path is `/profiles/current/detail` with zero path/query parameters (derives the current user from the auth session), but its Swagger _description_ text talks about a `userId` route parameter that doesn't exist on this route — almost certainly a stale copy-paste from `GetUserEndpoint`'s docs. The client function `getUserDetail()` takes no arguments, following the actual route, not the prose. Worth confirming with the backend team.
- [ ] `UserStatus` (1/2/3) is the one enum in this whole integration with a confirmed mapping (Active/Inactive/Suspended), stated directly in `GetUserDetail`'s prose — implemented as a proper `as const` union in `types/user-status.ts`, unlike every other enum encountered (see [coverage-report.md](../coverage-report.md)).
- [ ] `CreateUserRequest.roles`/`tempPassword` are typed optional based on prose phrasing ("Roles to grant..."), not an explicit "(required)" tag — worth confirming.
- [x] **`POST /users/search`'s response item now has a `Roles` field**, resolved 2026-07-24 via SimpleShop `docs/tasks/2026-07-22/Task4_search-users-endpoint-already-exists.md` (denormalized write-once snapshot, option 2). Unblocked `docs/tasks/2026-07-22/Task8_users-page-role-tabs.md`'s Admin/Normal-user tabs, now implemented.
- [ ] No `DELETE /profiles/{userId}` endpoint exists — Delete stays disabled in the Users page until it does.
