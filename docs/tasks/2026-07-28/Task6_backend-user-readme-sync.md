# Task 6: Update Backend-User Mirror Doc

**Status:** Done (2026-07-28) — completed from the backend side as part of SimpleShop's Task 18
**Category:** Documentation

## What was done

SimpleShop's backend Tasks 1-16 all landed the same day, so this doc was updated directly rather than waiting: `docs/backend/user/README.md` gained a new "Locale" section (the `Accept-Language` header already flows from this repo's shared Axios client, no frontend change needed), the rebuild endpoint in the endpoints table, the `SearchUsers` field-support changes (keyword now covers full name accent/case/word-order-insensitively; individual `firstName`/`lastName` filters retired), and `middleName`/`displayName` on the DTOs section. `docs/backend/auth/README.md`'s `RegisterRequest` DTO line was also fixed for the same `middleName` addition (found while touching the sibling doc, not originally in scope). Frontend Tasks 1-4 (actual UI/type changes) remain separately blocked/not started — this task was documentation-only.

## Objective

Keep `docs/backend/user/README.md` (this repo's own mirror of the User service's REST contract) in sync once the backend's MiddleName/DisplayName/search changes are final.

## Current state (grounded findings)

- `docs/backend/user/README.md` currently lists open TODOs already tracked (per the frontend research agent): `GetUserDetail` route/prose mismatch, `CreateUserRequest.roles`/`tempPassword` optionality unconfirmed, no delete endpoint. **Nothing in it mentions MiddleName, locale headers, or Elasticsearch search** — not a gap introduced by this epic, just not yet relevant until the backend ships.

## Scope

- Add `middleName` to the documented request/response shapes once SimpleShop Task 2/3 ship.
- Add a note on the `Accept-Language` header convention once SimpleShop Task 4 ships (even though no frontend code change is needed to send it, documenting _why_ it's sent and what it affects server-side is useful context for the next frontend engineer who touches this file).
- Update the `SearchUsers` section if SimpleShop Task 10 changes the request/response contract at all (coordinate directly with Frontend Task 4's findings).

## Dependencies

- **Depends on:** SimpleShop Tasks 2, 3, 4, 10 reaching a final, shipped contract — don't speculatively document an in-flight design.
- **Blocks:** nothing.

## Estimated complexity

Small — a documentation-only update, done incrementally as each backend piece lands.

## Completion checklist

- [x] `middleName` documented in request/response shapes
- [x] `Accept-Language` convention documented
- [x] `SearchUsers` section updated for the contract changes (contract shape unchanged; field-support behavior updated)
