# Task 15: Product List disables Add Cart based on default variation only

**Status:** Resolved 2026-07-27.

## Source

SmartCommerce V3 Search/Cart/Stock checklist audit, 2026-07-27 (read-only, no fixes applied).

## Current state

`ShopSearchPage.tsx:76`:

```tsx
disabled={!product.defaultVariationId || product.isInStock === false}
```

`isInStock` (`services/product/search-products.ts:24,34`, `SearchProductsItemResponse.isInStock`) is computed server-side against only the product's default variation — there is no per-variation stock data in the search response to aggregate from on the frontend even if it wanted to.

## Why this matters

Checklist requirement: disable Add Cart only when ALL variations are out of stock; if any variation has stock, keep it enabled. Today a product with an out-of-stock default variation shows fully disabled even when other variations are available, hiding purchasable inventory.

## Suggested acceptance criteria

- Once the backend exposes an aggregate any-variation-in-stock signal (SimpleShop Task 21), switch the disabling condition to that field instead of the current default-variation-only `isInStock`.
- No frontend-only fix is possible here — the backend doesn't emit the data needed for an "any variation" check today.

## What was done

Nothing functional — SimpleShop Task 21 fixed `isInStock`'s semantics server-side (now ORs stock across every Active variation) without changing the field's name or shape, so `ShopSearchPage.tsx:76`'s existing `disabled={!product.defaultVariationId || product.isInStock === false}` picks up the fix automatically. Only the stale `isInStock` doc comment in `services/product/search-products.ts` was corrected (it said "null when there's no default variation," which was describing the old default-variation-only semantics).

## What wasn't done

Nothing outstanding.

**Cross-ref:** SimpleShop `docs/tasks/2026-07-27/Task21_product-list-add-cart-checks-default-variation-only.md`.
