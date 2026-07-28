# Tasks — Overall Progress

One line per still-open task, most recent date first. Per-task detail lives in each date folder — see [README.md](./README.md) for the convention.

## 2026-07-28

Source: paired with the SimpleShop backend repo's planning-only epic, "User Service Search, Elasticsearch, Localization & Cache Layer" (`SimpleShop/docs/tasks/2026-07-28/00-architecture-and-plan.md`). Backend Tasks 1-16 and 18 shipped the same day, unblocking all 7 frontend tasks — implemented same day (team opted to pursue the optional Task 5 now rather than defer). See [2026-07-28/PROGRESS.md](./2026-07-28/PROGRESS.md) for detail.

- [x] Task 1 — Add MiddleName to User admin forms (`2026-07-28/Task1_middlename-user-forms.md`) — fixed: optional `middleName` field added to `users.schema.ts`, `CreateUserForm`/`EditUserForm`.
- [x] Task 2 — Add MiddleName to Register flow (`2026-07-28/Task2_middlename-register-flow.md`) — fixed: optional `middleName` field added to `auth.schema.ts`, `RegisterForm`, `RegisterRequest`.
- [x] Task 3 — Update types + adopt server DisplayName (`2026-07-28/Task3_middlename-and-displayname-types.md`) — fixed: `middleName`/`displayName` added to `services/user/*.ts` types; `toSessionUser()` and `UsersPage.tsx`'s name column now use server `displayName` instead of client-side concatenation.
- [x] Task 4 — Update User search UI for Elasticsearch-backed endpoint (`2026-07-28/Task4_search-users-es-cutover.md`) — verified no code change needed: `CriteriaRequest` shape unchanged, and the UI never filtered on `firstName`/`lastName` individually.
- [x] Task 5 — Locale switcher UI (`2026-07-28/Task5_locale-switcher-ui-followup.md`) — fixed: added `vi` as a second locale (full translated message bundle), `LocaleSwitcher` dropdown in `Topbar`, cookie-based server-side locale resolution replacing the hardcoded default. Trade-off: every route is now dynamically rendered (server reads a cookie per-request).
- [x] Task 6 — Update backend-User mirror doc (`2026-07-28/Task6_backend-user-readme-sync.md`) — done.
- [x] Task 7 — Add i18n message labels for MiddleName (`2026-07-28/Task7_i18n-message-labels.md`) — fixed: `fields.middleName`/`register.middleName` labels added.

## 2026-07-27

Source: full-system business-requirements audit (Product, Customer, Order+concurrency, Audit Log, Inventory) — read-only, no fixes applied yet. 12 tasks opened; 6 fixed, 5 blocked on the paired SimpleShop backend task, rest still open. A second audit pass this date (SmartCommerce V3 Search/Variation/Cart-Stock checklist) opened Tasks 13-17 — all 5 resolved same day, paired with the corresponding SimpleShop backend tasks. See [2026-07-27/PROGRESS.md](./2026-07-27/PROGRESS.md) for detail.

- [x] Task 1 — Order admin list/approve pages built from `localStorage`, not the real `SearchOrders` endpoint (`2026-07-27/Task1_order-list-uses-localstorage-not-search-api.md`) — fixed: `OrdersListPage`/`OrderApproveListPage` now use `searchOrders`/`useOrdersSearchQuery` with server-side pagination and filters. Update: backend added a customer-scoped `POST /orders/history` endpoint — `OrderHistoryListPage` migrated off local-orders too (`useOrderHistoryQuery`); `local-orders.store.ts` deleted, no client-only order-tracking store remains.
- [x] Task 2 — Customer search by phone (prefix + suffix) has no UI at all (`2026-07-27/Task2_customer-phone-search-ui-missing.md`) — fixed: `UsersPage` gets a phone filter (input + starts-with/ends-with mode select) wired through `useUsersSearchQuery` to `filters: [{ field: 'phone', operator: 'sw'|'ew' }]`.
- [x] Task 3 — Order edit UI missing item-update and delete (`2026-07-27/Task3_order-edit-missing-item-update-and-delete.md`) — fixed: new `update-order`/`delete-order` clients; `OrderDetailPage` gets admin-only Delete (Pending/Cancelled) and Pending-only "Edit items" (new `EditOrderItemsForm`). Surfaced a backend-contract gap: `GetOrderResponse.items` has no `variationId`, so existing lines are re-resolved via `getProduct` and default to the product's `isDefault` variation.
- [b] Task 4 — No conflict-resolution UI for concurrent order edits; blocked on SimpleShop Task 2 (`2026-07-27/Task4_order-concurrency-conflict-ui-missing.md`).
- [b] Task 5 — Customer delete button permanently disabled; blocked on SimpleShop Task 1 (`2026-07-27/Task5_customer-delete-button-disabled.md`).
- [x] Task 6 — Order Detail line items omit the Discount column (`2026-07-27/Task6_order-detail-discount-column-missing.md`) — fixed: added a Discount column to `OrderItems.tsx`, corrected its stale doc comment.
- [x] Task 7 — Order list table shows raw `customerId` instead of `customerName` (`2026-07-27/Task7_order-list-shows-customerid-not-name.md`) — fixed in `OrdersListPage.tsx`; also fixed the identical bug in `OrderApproveListPage.tsx`, found during implementation.
- [b] Task 8 — Audit trail dialog's client-side pagination workaround will silently miss data at scale; blocked on SimpleShop Task 6 (`2026-07-27/Task8_audit-trail-dialog-client-side-pagination-risk.md`).
- [b] Task 9 — Display `TotalQuantity` once it exists on the backend; blocked on SimpleShop Task 4 (`2026-07-27/Task9_order-total-quantity-display.md`).
- [b] Task 10 — Render `Variant` once it exists on the backend; blocked on SimpleShop Task 5 (`2026-07-27/Task10_order-item-variant-display.md`).
- [ ] Task 11 — `RebuildProductSearchIndex` frontend client is dead code (`2026-07-27/Task11_rebuild-search-index-dead-code.md`).
- [x] Task 12 — Stale code comments claiming missing endpoints/fields (`2026-07-27/Task12_stale-code-comments-order-list-and-items.md`) — `OrdersListPage.tsx` part fixed via Task 1; `OrderItems.tsx` part corrected via Task 6.
- [x] Task 13 — Order search UI has no Order ID filter (`2026-07-27/Task13_order-id-search-filter-missing.md`) — resolved.
- [x] Task 14 — No screen has a Variation Name field (`2026-07-27/Task14_variation-name-ui-missing.md`) — resolved; order-line `productName` still shows Product Name pending a separate backend decision.
- [x] Task 15 — Product List disables Add Cart on default variation only (`2026-07-27/Task15_product-list-add-cart-single-variation-only.md`) — resolved server-side, zero frontend code change needed.
- [x] Task 16 — Product Detail has no per-variation stock UI (`2026-07-27/Task16_product-detail-no-per-variation-stock-ui.md`) — resolved; also fixed a real bug where a pre-selected default variation could bypass the picker's disabled protection.
- [x] Task 17 — Add-to-cart/checkout swallow stock errors into generic toasts (`2026-07-27/Task17_add-to-cart-checkout-stock-error-handling-missing.md`) — resolved end-to-end.

## 2026-07-22

- [x] Task 1 — Audit trail dialog empty despite success (`2026-07-22/Task1_audit-trail-dialog-empty.md`) — fixed, bounded multi-page search + distinct empty state.
- [x] Task 2 — Cannot create variation (`2026-07-22/Task2_add-variation-cannot-create.md`) — resolved on the backend, no frontend fix needed.
- [x] Task 3 — Create-product UI single-variation gap (`2026-07-22/Task3_create-product-multi-variation-ui.md`) — implemented multi-variation UI with useFieldArray + Controller.
- [x] Task 4 — Category/Tag missing audit trail (`2026-07-22/Task4_category-tag-audit-trail-missing.md`) — built detail drawers with AuditTrailButton, service="Product" per established convention.
- [x] Task 5 — Order Detail missing customer fields (`2026-07-22/Task5_order-detail-missing-fields.md`) — updated types and UI to render customerName/customerPhone.
- [b] Task 6 — Checkout flow redesign (`2026-07-22/Task6_checkout-flow-redesign.md`) — Phase A + address done; payment method remains blocked on a not-yet-scoped backend task.
- [x] Task 7 — Inventory/Warehouse/Stock/Notification integration gaps (`2026-07-22/Task7_inventory-warehouse-notification-integration-gaps.md`) — fixed: notifications page, env vars, and Warehouse/Inventory/Stock lists all switched to real backend search endpoints.
- [x] Task 8 — Users page Admin/Normal-User tabs (`2026-07-22/Task8_users-page-role-tabs.md`) — unblocked and implemented: two-tab UI backed by `/users/search`'s new `role` filter.
- [x] Task 9 — Product search "Clear filters" (`2026-07-22/Task9_product-search-clear-filters.md`) — fixed, updated active check to include sortBy/sortDescending.

See [2026-07-22/PROGRESS.md](./2026-07-22/PROGRESS.md) for issue/caution detail on each.
