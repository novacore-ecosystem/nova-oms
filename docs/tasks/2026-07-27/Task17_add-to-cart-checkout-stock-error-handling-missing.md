# Task 17: Add-to-cart and checkout swallow stock errors into generic toasts

**Status:** Resolved 2026-07-27.

## Source

SmartCommerce V3 Search/Cart/Stock checklist audit, 2026-07-27 (read-only, no fixes applied).

## Current state

- Add-to-cart (`ShopSearchPage.tsx:33-41`, `ShopProductDetailPage.tsx:44-52`): both use a bare `catch { toast.error(...) }` — never inspects `err.status`/`err.code`, never updates any local out-of-stock state. `add-cart-item.ts` doc comment confirms the backend already returns a 400 for "not currently orderable," but the frontend doesn't branch on it today.
- Checkout (`CheckoutPage.tsx:263-269`, `checkout.queries.ts:33-37`): only distinguishes a generic 409 (cart-changed, triggers a cart-cache invalidation + generic "Your cart changed" toast) from every other error (generic toast). `ApiError` (`shared/types/index.ts:1-5`) only has `code, message, status` — no structured payload field; the envelope's `details: unknown | null` (`shared/lib/api/types.ts:13`) is never read anywhere in the app (repo-wide grep confirms only `mock.ts` sets it, always to `null`).

## Why this matters

Checklist requirement: when Create Order (or Add Cart) rejects due to insufficient stock, the frontend should mark the specific affected line items as out of stock, disable them, and require removal/replacement before retrying — not just show a generic error.

## Suggested acceptance criteria

- Extend `ApiError`/the API client to surface the structured `details` payload once the backend emits one (SimpleShop Tasks 18/20's `{ insufficients: [...] }`-style shape).
- Add-to-cart: on a stock-rejection response, mark the specific variation as out-of-stock in local state (disable its Add Cart control / selector option) instead of just toasting.
- Checkout: on a stock-rejection response, mark the specific cart line item(s) named in the error detail as out-of-stock/disabled, and block retrying checkout until the user removes or replaces them — replacing today's blanket "cart changed" message for this specific case.
- Confirm whether the existing 409/cart-invalidation path and the new insufficient-stock path are the same HTTP status or need to be distinguished by `messageCode` — check the actual `messageCode` SimpleShop's `InsufficientAmountException` maps to (`MessageCodeEnum.InsufficientStock`) once Task 20 lands, since today's frontend only branches on `status`, not `messageCode`.

## What was done

- **API client:** `ApiError` gained `details?: unknown`; `client.ts`'s `toApiError` now forwards `envelope.details`. Added `getInsufficientStockVariationIds(error): string[] | null` (`shared/types/index.ts`) — detects the shape _structurally_ (`details.insufficients` is a string array), not by hardcoding the backend's `messageCode` ("500"), so it stays correct if that code string ever changes. Confirmed the backend's actual wire value is `messageCode: "500"` via `MessageCodeAttribute`/`ToStringCode()`, but deliberately didn't hardcode it.
- **Add to Cart (Product List, `ShopSearchPage.tsx`):** catch block now checks `getInsufficientStockVariationIds`; on a match for the product's default variation, marks that product id in local state and disables its card's Add to Cart button (merged with the existing `isInStock` check) instead of just toasting.
- **Add to Cart (Product Detail, `ShopProductDetailPage.tsx`):** same pattern, keyed by variation id. Also fixed a real bug surfaced while doing this: the page's default-selected variation is set via `useState` initializer and can be a variation the picker would otherwise disable (a controlled `value` bypasses `SelectItem`'s `disabled`) — the Add to Cart button's disabled condition and the "Out of stock" badge now both check `locallyOutOfStockIds` in addition to the loaded `availableStock`. `VariantSelector` gained an `additionalOutOfStockIds` prop to merge locally-discovered rejections into its own disabled-option logic.
- **Get Cart type:** `CartItemResponse` (`services/order/get-cart.ts`) gained `availableStock`/`isInsufficientStock`, matching SimpleShop Task 19's backend response — this was a real gap (the frontend type hadn't been updated for that backend change yet).
- **Cart page (`CartPage.tsx`):** each line shows a destructive badge when `isInsufficientStock`; "Proceed to checkout" is disabled with a notice when any line is insufficient, forcing the user to remove/reduce before continuing — this is the actual place a user can act (quantity control + remove button both already exist here).
- **Checkout (`CheckoutPage.tsx`, `CheckoutSummary.tsx`):** `CheckoutSummary` (shared between the cart-review and confirm steps) shows the same per-line insufficient-stock badge. Both `CartReviewStep`'s "Continue" and `ConfirmStep`'s "Place order" are disabled (with a notice) whenever the loaded cart has any insufficient-stock line — using the live flags from Get Cart rather than re-deriving anything. `handlePlaceOrder`'s catch block now checks `getInsufficientStockVariationIds` first (before the existing 409 check): on a match, invalidates the cart query (so `useCartQuery` refetches with current stock) and routes the user back to the cart-review step with a specific toast, rather than the previous blanket "cart changed" 409 message.
- New i18n keys across `cart.json`, `checkout.json`, `commerce.json` (`checkoutSummary.insufficientStock`), `shop.json` (list + detail).
- `yarn tsc --noEmit` and `yarn lint` both pass clean (one pre-existing, unrelated warning in `AppDataTable.tsx`).

## What wasn't done

No visual/browser verification this session (no dev server started, no backend running to exercise the real 400/`details` payload end-to-end) — verified via `tsc`/`lint` only. The distinction between the existing 409 (cart-changed-at-creation-time) path and the new insufficient-stock path is by payload shape (`details.insufficients` present), not by a dedicated `messageCode` check, per the "what was done" note above — this is intentionally more robust than hardcoding "500", but means any _other_ future error that happens to shape its `details` as `{ insufficients: string[] }` would also be treated as insufficient-stock; judged an acceptable, unlikely collision rather than over-engineering a discriminator field that doesn't exist on the wire today.

**Cross-ref:** SimpleShop `docs/tasks/2026-07-27/Task18_add-cart-no-realtime-stock-check.md`, `Task20_create-order-insufficient-stock-error-not-structured.md`.
