# Task 7: Add i18n Message Labels for MiddleName

**Status:** Not started (planning only)
**Category:** Frontend

## Objective

Add the message-catalog entries the new Middle Name fields (Tasks 1, 2) need — split out as its own task since it's a distinct, easily-forgotten step in this codebase's i18n convention (message files are organized per-feature, per `docs/frontend/i18n.md`).

## Current state (grounded findings)

- `src/i18n/messages/en/users.json:36-37` — `fields.firstName`/`fields.lastName` (no `middleName` entry).
- `src/i18n/messages/en/auth.json:17-18` — `register.firstName`/`register.lastName` (no `middleName` entry).
- Only one locale bundle exists today (`en/`) — per Task 5's findings, `SUPPORTED_LOCALES = ['en']` — so this task only needs to touch the English bundle, not produce translations for a locale that isn't shipped yet.

## Scope

- `en/users.json`: add `fields.middleName` (e.g. "Middle name").
- `en/auth.json`: add `register.middleName`.

## Dependencies

- **Depends on:** nothing technical — can land alongside or slightly ahead of Tasks 1/2 (an unused message key is harmless).
- **Blocks:** Tasks 1 and 2 need these keys to exist before their `FormField label={t(...)}` calls resolve to real text instead of a missing-key fallback.

## Estimated complexity

Trivial.

## Completion checklist

- [ ] `fields.middleName` added to `en/users.json`
- [ ] `register.middleName` added to `en/auth.json`
