# Task 3: Order edit UI only supports owner info — no item edit, no delete

**Status:** Fixed.

## Resolution

- `src/services/order/update-order.ts` (`PUT /orders/{orderId}`) and `delete-order.ts` (`DELETE /orders/{orderId}`) client wrappers, plus `useUpdateOrderMutation`/`useDeleteOrderMutation` in `orders.queries.ts`.
- `OrderDetailPage` gains a Delete action in the header (admin-only via `hasRequiredRole`/`useSessionStore`, shown only for Pending/Cancelled orders, with a confirm modal) and an "Edit items" action in the Products tab (Pending-only), opening `EditOrderItemsForm`.
- `EditOrderItemsForm` (new) edits/removes existing lines and adds new ones via a product search picker (mirrors `StockPage`'s search-then-select pattern), backed by `useFieldArray`. **Caveat surfaced during implementation:** `PUT /orders/{orderId}` requires a `variationId` per item, but `GetOrderResponse.items` never carries one (`GetOrderItemResponse` only has `productId`) — so existing lines can't be pre-filled with the variation the customer actually ordered. The form re-resolves each line's variation via `getProduct(productId)`, defaulting to that product's `isDefault` variation, and exposes it as an editable dropdown so the admin can correct it before saving. This is a real gap in the backend contract, not a frontend shortcut — worth a backend task if precise variation-preserving edits matter.

Verified with `tsc --noEmit`, `eslint`, and a full `next build` (all clean). Not exercised end-to-end in a browser for the same reason as Task 2: `AuthGuard` needs a live backend session and the SimpleShop backend wasn't running locally.

## Source

Full-system business-requirements audit, 2026-07-27.

## Current state

The only wired order-edit mutation is `useUpdateOrderOwnerInfoMutation` (`services/order/update-order-owner-info.ts:22`), covering phone/address only. There is no frontend client for `PUT /orders/{id}` (line-item update, Pending-only per backend rule — `UpdateOrder.cs:36`/`UpdateOrderHandler.cs:20`) or `DELETE /orders/{id}` (admin hard-delete — `DeleteOrder.cs:28`), even though both exist and work on the backend.

## Why this matters

"CRUD Order" is an explicit requirement; Update (of order contents, not just owner info) and Delete are both present on the backend but entirely unreachable from the UI.

## Suggested acceptance criteria

- New `src/services/order/update-order.ts` and `delete-order.ts` client wrappers.
- Order Detail page gains an item-edit flow (Pending orders only) and a delete action (admin-only, with confirmation).

**Cross-ref:** none — pure frontend catch-up, backend already supports this.
