# Task 2: Add MiddleName to Register Flow

**Status:** Not started (planning only — paired with SimpleShop's Task 3, `2026-07-28/Task3_middlename-cross-service-contracts.md`)
**Category:** Frontend

## Objective

Add the optional Middle Name field to self-registration, mirroring the admin Create User form (Task 1), once the backend's Auth `RegisterRequest` gains `middleName` (SimpleShop Task 3).

## Current state (grounded findings)

- `src/features/auth/components/RegisterForm.tsx:17,38-39` — default values `{ email: '', password: '', firstName: '', lastName: '', phoneNumber: '' }`, two side-by-side `firstName`/`lastName` fields.
- `src/features/auth/auth.schema.ts:12-18` — `registerSchema`, comment: "Mirrors ... `RegisterRequest` exactly" — `firstName`/`lastName` both `z.string().min(1)`.
- `src/services/auth/register.ts:7-8` — `RegisterRequest` type, `firstName`/`lastName`.
- `src/i18n/messages/en/auth.json:17-18` — `register.firstName`/`register.lastName` labels.

## Scope

- `auth.schema.ts`: add `middleName: z.string().optional()` to `registerSchema`, keeping the "mirrors RegisterRequest exactly" comment accurate.
- `RegisterForm.tsx`: add the field, default `''`.
- `services/auth/register.ts`: add `middleName` to the `RegisterRequest` type.
- `en/auth.json`: add `register.middleName` label.

## Dependencies

- **Depends on:** SimpleShop Task 3 (Auth's `RegisterRequest`/`RegisterCommand` must accept `middleName` first).
- **Blocks:** nothing else.

## Estimated complexity

Small — identical shape to Task 1, different form.

## Risks

- Low — purely additive, optional field, no existing validation logic to conflict with.

## Completion checklist

- [ ] `middleName` added to `registerSchema`, `RegisterRequest` type, and `RegisterForm`
- [ ] `en/auth.json` label added
- [ ] Manual test: register a new account with a Middle Name, confirm it reaches User service intact (cross-check against SimpleShop Task 3's end-to-end test)
