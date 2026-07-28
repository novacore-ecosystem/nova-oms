# Task 3: Update Types + Adopt Server DisplayName

**Status:** Not started (planning only — paired with SimpleShop's Task 2/5, `2026-07-28/Task{2,5}_*.md`)
**Category:** Frontend

## Objective

Update every TypeScript service-layer type that assumes `firstName`/`lastName` only, and replace this codebase's one hand-rolled name-concatenation helper with the backend's new locale-aware `DisplayName` field, once it ships (SimpleShop Task 5).

## Current state (grounded findings)

Every `firstName`/`lastName` hit in `src/` (confirmed via full-repo grep, paired lines for both fields):

- `src/services/user/{get-user-detail.ts:10-11, get-user.ts:10-11, search-users.ts:12-13, create-user.ts:9-10, update-user.ts:5-6}` — response/request type definitions.
- `src/services/auth/register.ts:7-8`.
- `src/features/auth/api/auth.queries.ts:15` — **`toSessionUser()`**, this codebase's only hand-rolled display-name logic: `[detail.firstName, detail.lastName].filter(Boolean).join(' ').trim() || detail.userName || detail.email || 'User'`. This is exactly what the backend's `DisplayName` formatter (SimpleShop Task 5) makes obsolete.
- `src/features/users/components/UsersPage.tsx:73` — identical hand-rolled concatenation for the admin user-list name column: `` `${row.original.firstName ?? ''} ${row.original.lastName ?? ''}`.trim() || '—' ``.

No `middleName`/`displayName` (as a person-name concept) hits exist anywhere today — confirmed, zero matches.

## Scope

- Add `middleName: string | null` to every type in `services/user/*.ts` listed above.
- Add `displayName: string` to `GetUserDetailResponse`/`GetUserResponse`/`SearchUsersItemResponse`-equivalent types, once the backend response actually includes it.
- `auth.queries.ts`'s `toSessionUser()`: replace the `[firstName, lastName].join(...)` fallback chain with `detail.displayName || detail.userName || detail.email || 'User'` — keep the same fallback chain shape, just swap the first link from client-computed to server-provided.
- `UsersPage.tsx:73`: replace the inline concatenation with the row's `displayName` field directly.
- Do **not** remove `firstName`/`lastName` from any type — they're still needed for the edit forms (Task 1) to pre-fill; `displayName` is additive, not a replacement for the underlying parts.

## Dependencies

- **Depends on:** SimpleShop Task 2 (MiddleName on DTOs) and Task 5 (DisplayName field added to responses) — this task can't meaningfully finish until both exist on the wire, though the `middleName` type additions can land as soon as Task 2 ships, independently of `displayName`.
- **Blocks:** nothing else directly, but is the natural place a reviewer would look to confirm the frontend actually stopped hand-rolling name concatenation once the backend formatter shipped.

## Estimated complexity

Small — type additions plus two small find-and-replace-style changes to existing display logic.

## Risks

- If the backend's `DisplayName` is computed using a **fixed default locale** rather than the actual caller's locale (a real possibility per SimpleShop Task 5/13's own flagged uncertainty for gRPC-sourced instances, though REST responses do have `ICurrentLocaleService`), don't assume the value will vary with the locale store's current setting — verify against the actual backend behavior before trusting it end-to-end.

## Completion checklist

- [ ] `middleName` added to all `services/user/*.ts` types
- [ ] `displayName` added once the backend response includes it
- [ ] `toSessionUser()` updated to prefer server `displayName`
- [ ] `UsersPage.tsx`'s name column updated to use `displayName` directly
- [ ] Manual test: confirm the header/user-menu display name and the admin list's name column both reflect the server value, not a client recomputation
