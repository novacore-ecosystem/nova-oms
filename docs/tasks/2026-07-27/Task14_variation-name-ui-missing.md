# Task 14: No screen has a Variation Name field — everything falls back to SKU/id or Product Name

**Status:** Resolved 2026-07-27.

## Source

SmartCommerce V3 Search/Cart/Stock checklist audit, 2026-07-27 (read-only, no fixes applied).

## Current state

- Variation TS type (`services/product/get-product.ts:4-19`, `ProductVariationResponse`) has no `name` field.
- Variation create/update form (`features/products/products.schema.ts:23-31`, `variationFormSchema`) has no `name` input; used by `VariantFormDialog.tsx:29-39,76-92` and `ProductCreateDialog.tsx:36,82,111-174`.
- Product Variants table (`components/ProductVariantsTab.tsx:94-104`) has no Name column.
- Product Detail variant selector (`shared/commerce/VariantSelector.tsx:29-32`) labels options as `` `${v.sku ?? v.id} — ${v.price.toFixed(2)}` `` — SKU/id, never a name.
- Order editor variation picker (`features/orders/components/EditOrderItemsForm.tsx:160-163,259-262`) same SKU/id fallback; the order line's `productName` field (lines 114, 127) is explicitly sourced from `product.name`, not variation.

## Why this matters

Checklist requirement: variation-name should be the source of truth in every screen that renders a variation — list, detail, editor, selection, order picker. Right now there is no UI surface for it because the backend doesn't emit it yet (blocked on SimpleShop Task 16).

## Suggested acceptance criteria

- Once `ProductVariationResponse.Name` exists (SimpleShop Task 16): add `name` to the TS type, add a required Name input to `variationFormSchema`/`VariantFormDialog`/`ProductCreateDialog`, add a Name column to `ProductVariantsTab`, and change `VariantSelector` and `EditOrderItemsForm`'s picker labels to `v.name` (fall back to SKU only if a variation somehow has no name, which shouldn't be reachable once the backend requires it).
- Decide whether `EditOrderItemsForm`'s `productName` field should become `variationName` once the backend contract question in SimpleShop Task 16 (whether `ProductVariationCreatedIntegrationEvent`/`OrderProductCatalog` gets a variation-name field) is resolved — this frontend change is blocked on that backend decision, not just the base Variation.Name wiring.

## What was done

- `ProductVariationResponse` (`services/product/get-product.ts`) gained `name: string | null`.
- `variationFormSchema` (`features/products/products.schema.ts`) gained a required `name` field; `VariationInput`/`UpdateVariationRequest` (`services/product/add-variation.ts`/`update-variation.ts`) gained `name: string`; `toVariationRequest` (`features/products/api/products.queries.ts`) passes it through.
- `VariantFormDialog.tsx` (add/update variation) and `ProductCreateDialog.tsx` (create-product's inline variation sub-form) both gained a required Name input, wired into defaultValues/`append()` calls.
- `ProductVariantsTab.tsx` gained a Name column; the delete-confirmation dialog title now prefers `variation.name` over `variation.sku`.
- `VariantSelector.tsx` (Product Detail's picker) now labels options `${v.name ?? v.sku ?? v.id} — ${price}` instead of `${v.sku ?? v.id} — ${price}`.
- `EditOrderItemsForm.tsx` (admin order-item picker, both the existing-line selector and the add-item picker) — same `v.name ?? v.sku ?? v.id` fallback. `productName` (the order-line's own display field) was **not** changed to `variationName` — it's still sourced from `product.name`/`pickerProduct.name`, since the backend hasn't wired `OrderProductCatalog`/the integration event consumer to a variation name yet (SimpleShop Task 16 explicitly left this out of scope). Changing it now would just display an always-null/undefined field.
- Also updated three Inventory-feature screens found while auditing "anywhere variations are rendered" that weren't in the original checklist list but do render variation identifiers: `StockPage.tsx`, `WarehouseDetailPage.tsx`, `InventoryDetailPage.tsx` — all now prefer `variation.name` over `variation.sku`.
- New i18n keys: `products.variants.formDialog.name`, `products.variants.table.name`.
- `yarn tsc --noEmit` passes across the whole project.

## What wasn't done

`EditOrderItemsForm`'s order-line `productName` field intentionally still shows the parent product's name, not the variation's — blocked on the backend decision noted above (SimpleShop Task 16's "what wasn't done"). No visual/browser verification was performed this session (no dev server was started) — verified via `tsc` only; recommend a manual pass through Create Product → Add Variation → Product Detail before considering this fully done end-to-end.

**Cross-ref:** SimpleShop `docs/tasks/2026-07-27/Task16_variation-name-not-wired.md`.
