# Task 16: Product Detail has no per-variation stock UI — none exists to build on

**Status:** Resolved 2026-07-27.

## Source

SmartCommerce V3 Search/Cart/Stock checklist audit, 2026-07-27 (read-only, no fixes applied).

## Current state

`ProductVariationResponse` (`services/product/get-product.ts:4-19`) has no stock field at all. `VariantSelector.tsx:21-23` filters options only by lifecycle `status` (`Inactive`/`Discontinued`), never by stock — there's no stock data to filter on. `ShopProductDetailPage.tsx:118` disables "Add to Cart" only when no variation is selected, not based on availability — a user can select and attempt to buy an out-of-stock variation today with no warning at any point in the flow.

## Why this matters

Checklist requirement: every variation should show its own stock state, out-of-stock variations should be disabled/unselectable, and users can't choose unavailable variations. None of this is buildable today since the API returns no stock signal per variation.

## Suggested acceptance criteria

- Once `ProductVariationResponse` carries per-variation stock (SimpleShop Task 22): add a stock badge/label per option in `VariantSelector`, extend the `status`-based filter to also treat zero-stock as unselectable (disabled `<option>`/list item, not removed — so the user can see it exists but can't pick it), and gate the "Add to Cart" button on the selected variation's stock in addition to the existing "is anything selected" check.
- Decide the exact disabled-vs-hidden UX for out-of-stock variations (checklist says "disabled," implying visible-but-unselectable rather than removed from the list).

## What was done

- `ProductVariationResponse` gained `availableStock: number | null` (null = Inventory unreachable/unknown, not confirmed zero).
- `VariantSelector.tsx`: each option's stock is checked (`availableStock === 0`); out-of-stock variations stay in the list (per "disabled, not hidden") with `(Out of stock)` appended to the label and `disabled: true` on the `AppSelect` option, which Radix's underlying `SelectItem` genuinely prevents selecting via click or keyboard — not just a visual/CSS disable.
- `ShopProductDetailPage.tsx`: fixed a real bug this surfaced — the page pre-selects a default variation on load (`variations.find(v => v.isDefault)?.id ?? variations[0]?.id`) via `useState`'s controlled `value`, which bypasses the picker's disabled-option protection entirely (a controlled `value` can be set programmatically to a disabled option's id). Added `selectedVariation.availableStock === 0` to the "Add to Cart" button's disabled condition, and a destructive "Out of stock" badge next to the price when the currently-selected variation (whether picked by the user or defaulted on load) is confirmed at 0. `availableStock === null` (unknown) is treated as available on both checks, matching the backend's fail-open intent.
- New i18n keys: `commerce.variantSelector.outOfStock`, `shop.detail.outOfStock`.
- `yarn tsc --noEmit` passes.

## What wasn't done

No visual/browser verification this session (no dev server started). The "every variation shows its own stock state" requirement is satisfied via the picker's inline `(Out of stock)` label rather than a separate stock-quantity display per option (e.g. "3 left") — the backend only returns a boolean-relevant integer, not a "low stock" threshold concept, so a richer per-option stock display wasn't invented without that being asked for.

**Cross-ref:** SimpleShop `docs/tasks/2026-07-27/Task22_get-product-no-per-variation-stock.md`.
