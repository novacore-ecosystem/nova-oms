# Task 1: Add MiddleName to User Admin Forms

**Status:** Not started (planning only — paired with SimpleShop's Task 1/2/3, `2026-07-28/Task{1,2,3}_*.md`)
**Category:** Frontend

## Objective

Add an optional Middle Name field to the admin User create/edit forms, once the backend ships `MiddleName` on `CreateUserRequest`/`UpdateUserRequest` (SimpleShop Task 2).

## Current state (grounded findings)

- `src/features/users/components/CreateUserForm.tsx:26-27,46-47` — `firstName`/`lastName` rendered as two side-by-side `FormField`s, default values `''`.
- `src/features/users/components/EditUserForm.tsx:38-39` — same two-field layout, plus `phoneNumber`.
- `src/features/users/users.schema.ts:8-16,21-25` — `createUserSchema`/`updateUserSchema`, both with `firstName: z.string().min(1)` and `lastName: z.string().min(1)` as separate required fields.
- `src/i18n/messages/en/users.json:36-37` — `fields.firstName`/`fields.lastName` labels.
- No `middleName` reference exists anywhere in `src/` today (verified, zero hits).

## Scope

- `users.schema.ts`: add `middleName: z.string().optional()` (or `.default('')`) to both `createUserSchema`/`updateUserSchema`.
- `CreateUserForm.tsx`/`EditUserForm.tsx`: add a `middleName` `FormField` between First Name and Last Name (matching the domain field order in the backend entity).
- `en/users.json`: add `fields.middleName` label.
- No change needed to `UsersPage.tsx`'s search box — Middle Name search behavior is covered by Task 4 (search UI), not this task.

## Dependencies

- **Depends on:** SimpleShop Task 2 (`CreateUserRequest`/`UpdateUserRequest` must have `middleName` on the wire first).
- **Blocks:** nothing else in this repo directly.

## Estimated complexity

Small — same shape as the existing two fields, one more of the same.

## Risks

- If the backend field is optional (recommended per the backend task's design), make sure the zod schema and the API call both treat an empty string as valid, not `undefined`-vs-`''` mismatches that trip up the request payload.

## Completion checklist

- [ ] `middleName` added to both zod schemas, optional
- [ ] `CreateUserForm`/`EditUserForm` render the new field
- [ ] `en/users.json` label added
- [ ] Manual test: create/edit a user with and without a Middle Name, confirm it round-trips correctly against the real backend
