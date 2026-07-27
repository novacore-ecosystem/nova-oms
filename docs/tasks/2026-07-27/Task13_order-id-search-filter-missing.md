# Task 13: Order search UI has no Order ID filter

**Status:** Resolved 2026-07-27.

## Source

SmartCommerce V3 Search/Cart/Stock checklist audit, 2026-07-27 (read-only, no fixes applied).

## Current state

The order search/list page(s) (`OrdersListPage`/`OrderApproveListPage`, wired through `useOrdersSearchQuery`) only expose filters for customer name and phone (prefix/suffix), per the backend's current `OrderCriteriaDefinition` (`customerName, phone, status, createdAt`). There is no Order ID field in the filter UI, and there's currently no backend field to filter by ID through the search endpoint either — `GetOrder` (exact ID fetch) is a separate lookup, not part of search/filter.

## Why this matters

Checklist requirement: Order search should support exact Order ID lookup as a keyword. Support staff currently can't search a list by (partial-knowledge or copy-pasted) order ID — they'd need the exact ID to hit `GetOrder` directly, or scroll/paginate through results.

## Suggested acceptance criteria

- Add an Order ID input to the order search filter UI, wired to the new backend field once SimpleShop Task 14 adds it (`filters: [{ field: 'id', operator: 'eq' }]`, matching the existing pattern used for the phone filter's `sw`/`ew` operators).
- Exact match only, per the checklist (no partial/contains — GUIDs).
- Confirm UX: should entering an Order ID short-circuit other filters (customer name/phone/status), or combine with them as an AND? Recommend combine-as-AND for consistency with how other filters already behave, unless product/UX direction says otherwise.

## What was done

- `OrdersSearchParams` (`features/orders/api/orders.queries.ts`) gained `orderId?: string`; `useOrdersSearchQuery` pushes `{ field: 'id', operator: 'eq', value }` when set — combines as AND with every other filter, consistent with the existing pattern.
- `OrdersListPage.tsx` (the canonical admin order search/list page, with its existing `FilterPanel`) gained an Order ID text input above the Status filter, wired to the new param, included in the panel's `active`/clear-filters state.
- New i18n keys `orders.filters.orderId`/`orderIdPlaceholder` (`en/orders.json`).
- `OrderApproveListPage.tsx` (Confirmed-only, purpose-built approval queue with no filter UI at all today, fixed to `status: Confirmed`) was deliberately left untouched — it isn't the general search surface the checklist item is about, and adding a filter panel there would be new UI scope beyond "add Order ID search."
- `yarn tsc --noEmit` passes.

## What wasn't done

Nothing deferred within this task's scope.

**Cross-ref:** SimpleShop `docs/tasks/2026-07-27/Task14_order-id-search-filter-missing.md`.
