# Progress — 2026-07-27

Status legend: `[ ]` not started · `[~]` in progress · `[b]` blocked · `[x]` done

Source: full-system business-requirements audit covering Product, Customer, Order (incl. concurrency), Audit Log, and Inventory — read-only, no fixes applied. A second pass this date (SmartCommerce V3 Search/Variation/Cart-Stock checklist, Tasks 13-17) was fully implemented, paired with the corresponding SimpleShop backend tasks. See the SimpleShop backend repo's own `docs/tasks/2026-07-27/` for the backend-side counterpart tasks.

- [x] **Task 1 — Order admin list/approve pages are built from `localStorage`, not the real `SearchOrders` endpoint.** Fixed: new `search-orders.ts` client + `useOrdersSearchQuery`; `OrdersListPage`/`OrderApproveListPage` (both Admin-only routes) now search the real backend with server-side pagination, status/phone/created-date filters, and customer-name keyword search. `OrderHistoryListPage` was initially left on `useLocalOrdersQuery` — `SearchOrders` is `RequireAdmin`-gated and no customer-scoped "list my orders" endpoint existed yet, so a non-admin hitting it would 403; that page's route has no role restriction. Also fixed a related gap found in review: `useOrderRealtimeUpdates`/approve-cancel mutations only invalidated the per-order detail query, which no longer feeds the new list query — added `orderKeys.searches()` invalidation so status changes refresh the table live. **Update:** the backend later added a real customer-scoped `POST /orders/history` endpoint — `OrderHistoryListPage` migrated to `useOrderHistoryQuery`, and `local-orders.store.ts` was deleted entirely (no client-only order-tracking store remains). See the task file's own "Update" section.
- [x] **Task 2 — Customer search by phone (prefix + suffix) has no UI at all.** Fixed: added a phone filter (text input + starts-with/ends-with mode select, in a `FilterPanel` next to the existing keyword search) to `UsersPage`; `useUsersSearchQuery` now sends `filters: [{ field: 'phone', operator: 'sw' }]` for prefix or `'ew'` for suffix, same `CriteriaFilter` shape the orders phone filter already uses.
- [x] **Task 3 — Order edit UI only supports owner info.** Fixed: new `update-order.ts`/`delete-order.ts` clients; `OrderDetailPage` gets an admin-only Delete action (Pending/Cancelled only, with confirmation) and a Pending-only "Edit items" action opening the new `EditOrderItemsForm`. Surfaced a real backend-contract gap along the way — `GetOrderResponse.items` has no `variationId`, so existing lines have to be re-resolved via `getProduct` and defaulted to the product's `isDefault` variation, editable by the admin if that guess is wrong.
- [b] **Task 4 — No conflict-resolution UI for concurrent order edits.** Blocked on SimpleShop Task 2 (version token must exist in the contract first).
- [b] **Task 5 — Customer delete button permanently disabled.** Blocked on SimpleShop Task 1.
- [x] **Task 6 — Order Detail line items omit the Discount column**, despite it already being fetched from the API. Fixed: added a Discount column to `OrderItems.tsx`, corrected its stale doc comment.
- [x] **Task 7 — Order list table shows raw `customerId` instead of `customerName`.** Fixed in `OrdersListPage.tsx`; also fixed the same bug in `OrderApproveListPage.tsx` (found during implementation, same DTO/root cause).
- [b] **Task 8 — Audit trail dialog's client-side pagination workaround will silently miss data at scale.** Blocked on SimpleShop Task 6 for the real fix; the stray `console.log` cleanup is unblocked.
- [b] **Task 9 — Display `TotalQuantity` once it exists on the backend.** Blocked on SimpleShop Task 4.
- [b] **Task 10 — Render `Variant` once it exists on the backend OrderItem DTO.** Blocked on SimpleShop Task 5.
- [x] **Task 11 — `RebuildProductSearchIndex` frontend client is dead code** (never called from any component). Fixed: added `useRebuildProductSearchIndexMutation` and a "Rebuild Index" action (with confirmation dialog) to the Admin-only `ProductSearchPage`, invalidating the product list/search cache on success.
- [x] **Task 12 — Stale code comments** claiming endpoints/fields don't exist when they now do (or partially do). `OrdersListPage.tsx` comment gone via Task 1; `OrderItems.tsx` comment corrected via Task 6.

### SmartCommerce V3 Search/Variation/Cart-Stock checklist (same date, second audit pass)

- [x] **Task 13 — Order search UI has no Order ID filter.** Resolved: exact-match Order ID field added to `OrdersListPage`'s filter panel.
- [x] **Task 14 — No screen has a Variation Name field**; everything falls back to SKU/id or Product Name. Resolved: forms/table/selectors/order-picker + 3 inventory screens found while auditing now show `variation.name`. Order line `productName` still shows Product Name (blocked on a separate backend decision).
- [x] **Task 15 — Product List disables Add Cart based on default variation only**, not "any variation in stock." Resolved server-side (SimpleShop Task 21) with zero frontend code change needed — existing `isInStock` check picked it up automatically; stale doc comment corrected.
- [x] **Task 16 — Product Detail has no per-variation stock UI** — resolved: out-of-stock variations disabled (not just hidden) in the picker; fixed a real bug where a pre-selected default variation could bypass the picker's disabled protection entirely.
- [x] **Task 17 — Add-to-cart and checkout swallow stock errors into generic toasts**, no per-item marking. Resolved: structured error detail parsed end-to-end; Cart/Checkout both mark and block on insufficient-stock lines; also fixed a stale `CartItemResponse` FE type missing Task 19's new fields.

## Cross-repo dependencies

- Tasks 4, 5, 8, 9, 10 are blocked on the corresponding SimpleShop backend task of the same theme (see `SimpleShop/docs/tasks/2026-07-27/`).
- Tasks 2, 3, 6, 7, 11, 12 need no backend work — pure frontend catch-up or cleanup.
- Task 1 done as of 2026-07-27 — no backend work was needed, `SearchOrders` already existed.
- Tasks 13-17 (second audit pass) all resolved 2026-07-27, each paired with its SimpleShop backend task (14, 16, 21, 22, 18/20 respectively) which landed the same session.
