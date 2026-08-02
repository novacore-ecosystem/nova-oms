# Task 1: Inventory Admin Redesign - Tier 1 Foundation

**Status**: Planning → Implementation  
**Priority**: High  
**Assigned To**: Frontend Team  
**Due**: Week 3 (2026-08-23)  
**Effort**: 15 days (3 weeks)

---

## Context

The Inventory backend has undergone a major redesign with new domain models and phase-based workflows. The frontend must align with these new capabilities. This is the first of three tiers, focusing on essential warehouse management and stock operations.

**Planning Document**: See `docs/design/inventory/PLANNING.md`

---

## Deliverables

### 1.1 Warehouse Management Dashboard & CRUD (5-7 days)

**Objective**: Complete warehouse lifecycle management from a single location.

**API Endpoints**:
- `POST /warehouses` — Create new warehouse
- `GET /warehouses` (search) — List warehouses with pagination
- `GET /warehouses/{id}` — Retrieve warehouse details

**Features to Implement**:
- [ ] List warehouses with quick-view table (code, name, type, status, zone count, capacity utilization)
- [ ] Create warehouse modal with:
  - Code (unique, required)
  - Name (required)
  - Type selector: DistributionCenter, FulfillmentCenter, RetailStore, TransitHub, ReturnCenter, Manufacturing, Supplier, ColdStorage, Virtual
  - Address fields: Country, State/Province, City, District, Ward, Street, Postal Code
  - Auto-generates primary storage zone on creation
- [ ] Warehouse detail page with tabs:
  - **Summary**: Basic info, address, contact, location
  - **Settings**: Warehouse capabilities (receiving, shipping, reservation, transfer, picking, returns, negative stock)
  - **Zones**: View/create/edit/delete warehouse zones (type, capacity, temperature/humidity ranges, picking strategy FIFO/LIFO/FEFO)
  - **Metadata**: Audit trail
- [ ] Status transitions: Activate, Deactivate, Maintenance, Close (with state validation)
- [ ] Search/filter by: code, name, type, status
- [ ] Responsive design (desktop + tablet)

**UI/UX Considerations**:
- Warehouse-centric navigation (warehouse selector sticky in header)
- Clear visual distinction between warehouse types
- Zone configuration must be accessible but not overwhelming
- Capacity visualization (if capacity data available)

**Components to Create**:
- `WarehouseListPage` (server-paginated)
- `WarehouseDetailPage` (with tabs)
- `WarehouseCreateDialog` / `WarehouseEditDialog`
- `WarehouseSelector` (reusable quick-jump)
- `WarehouseZoneManager` (zone CRUD)
- `WarehouseCapabilityToggle` (settings)

---

### 1.2 Inventory Stock Overview (5-6 days)

**Objective**: Real-time visibility into warehouse stock levels with drill-down capability.

**API Endpoints**:
- `GET /inventories/search` — Search inventory with filters
- `GET /inventories/{id}` — Get detailed stock record
- `GET /inventories/product/{productId}` — Get all warehouse stock for a product

**Features to Implement**:
- [ ] Stock search/list page with:
  - Server-paginated grid view
  - Quick filters: warehouse, product, SKU, status
  - Column visibility: Product, SKU, Warehouse, On-Hand, Reserved, Incoming, Outgoing, Damaged, Available, Status
  - Quick-view card showing: Available quantity, threshold status (safety stock, reorder point)
  - Bulk export to CSV
- [ ] Stock status indicators:
  - **Green**: Healthy stock (above reorder point)
  - **Yellow**: Low stock (at/below reorder point)
  - **Red**: Critical (at/below safety stock)
  - **Gray**: Inactive/Blocked
- [ ] Stock breakdown display:
  - On-hand quantity
  - Reserved quantity (commitments)
  - Incoming quantity (pending receipt)
  - Outgoing quantity (pending shipment)
  - Damaged quantity (non-sellable)
  - Available quantity (on-hand minus reserved) — **calculated, not stored**
- [ ] Inventory detail page showing:
  - Stock levels breakdown with visual stacked bar
  - Thresholds (safety stock, reorder point, maximum stock)
  - Quick actions: Stock In, Stock Out, Adjust Stock
  - Transaction history timeline
  - Related warehouse info (link to warehouse)
- [ ] Search memory: remember last filters across sessions (localStorage or store)

**UI/UX Considerations**:
- Color-coded status for quick scanning
- "Available" quantity must be prominent (most important for operations)
- Avoid showing unnecessary precision (round to 1 decimal)
- Mobile-friendly for warehouse operations

**Components to Create**:
- `StockListPage` (server-paginated)
- `StockDetailPage` (summary + actions + history)
- `StockQuantityBreakdown` (visual stacked bar)
- `InventoryStatusIndicator` (color + label + threshold)
- `StockFilters` (warehouse, product, status, date range)

---

### 1.3 Stock In / Stock Out Operations (3-4 days)

**Objective**: Simple, fast stock quantity adjustments with full audit trail.

**API Endpoints**:
- `POST /inventories/{id}/stock-in` — Increase stock
- `POST /inventories/{id}/stock-out` — Decrease stock
- `POST /inventories/{id}/adjust-stock` — Correct stock to known value

**Features to Implement**:
- [ ] Quick-entry forms (one unified component for all three operations):
  - Warehouse selector (required, pre-fill from context if available)
  - Product selector (required, searchable)
  - Quantity input (required, positive integer)
  - Reason dropdown or text field (required, with common presets)
  - Before/After quantity display (read-only, shows impact)
- [ ] Real-time validation:
  - Prevent over-deduction (stock-out cannot exceed available quantity)
  - Prevent negative after-value for adjust (if warehouse doesn't allow negative stock)
  - Show validation errors in-line
- [ ] Operation confirmation:
  - Display before/after quantities
  - Show reason for audit
  - Confirm button with loading state
  - Success toast with undo option (if possible via adjustment)
- [ ] Batch operations:
  - Upload CSV for bulk stock-in or stock-out
  - CSV template available for download
  - Validate entire batch before submission
  - Show results/errors after batch completion
- [ ] Transaction history view (immutable ledger):
  - Show all three operations in chronological order
  - Link to related document (if applicable)
  - Display user who performed operation and timestamp

**Common Reason Presets**:
- Received shipment
- Customer damage
- Inventory adjustment
- Physical count variance
- Warehouse transfer
- Sample removal
- Obsolete/scrap

**UI/UX Considerations**:
- Quick-entry modal should be fast (3-4 fields max)
- Keyboard shortcuts for warehouse/product selection (type to search)
- Barcode input support (for mobile scanning future-proofing)
- Show "Available quantity" before out-operation to prevent mistakes

**Components to Create**:
- `StockActionDialog` (unified form for all three operations)
- `StockActionForm` (form logic + validation)
- `BatchStockUploadDialog` (CSV import)
- `StockActionConfirmation` (before/after display)

---

### 1.4 Document Workflow Dashboard (8-10 days)

**Objective**: Unified control center for inventory documents (receipt, issue, transfer, adjustment, return, cycle count).

**API Endpoints** (to be confirmed with backend):
- `POST /documents` — Create document
- `GET /documents/{id}` — Get document details
- `GET /documents/search` — List documents
- `POST /documents/{id}/submit` — Submit for approval
- `POST /documents/{id}/approve` — Approve document
- `POST /documents/{id}/complete` — Complete (finalize)
- `POST /documents/{id}/cancel` — Cancel document
- Document item CRUD endpoints

**Features to Implement**:
- [ ] Document list page with:
  - Type filter: Receipt, Issue, Transfer, Adjustment, Return, CycleCount, Production, Consumption
  - Status filter: Draft, PendingApproval, Approved, Completed, Cancelled
  - Date range filter (created, approved, completed)
  - Search by document number
  - Server-paginated results
  - Quick-view card with status and key metrics
- [ ] Create document wizard with:
  - Step 1: Document type selector + reason (if applicable)
  - Step 2: Warehouse selection (source/destination based on type)
  - Step 3: Add line items (product, quantity, UOM, lot/serial if applicable)
  - Step 4: Review + Submit
  - Auto-generated document number display
- [ ] Draft editing (before submission):
  - Add/edit/remove line items
  - Change warehouses
  - Add description/notes
  - Bulk add items (CSV import)
- [ ] Workflow status pipeline visualization:
  - **Draft** (yellow) → Submit → **PendingApproval** (orange) → Approve → **Approved** (blue) → Complete → **Completed** (green)
  - Timeline view showing who, when, why for each transition
- [ ] Document detail page with:
  - Header: Document number, type, status, dates (created/submitted/approved/completed)
  - Line items table
  - Workflow timeline (audit trail)
  - Action buttons (context-sensitive: Submit, Approve, Complete, Cancel)
  - Cancel confirmation dialog (with restriction: cannot cancel completed)
- [ ] Approval workflow:
  - View documents pending approval (dashboard badge count)
  - Bulk approve multiple documents
  - Approval signature/comment capture
- [ ] Role-based action visibility:
  - Submit: Only if Draft
  - Approve: Only if PendingApproval (admin role check)
  - Complete: Only if Approved
  - Cancel: Only if not Completed

**UI/UX Considerations**:
- Status pipeline should be immediately obvious (color-coded)
- Large action buttons for common workflows
- Prevent accidental cancellation (confirmation dialog)
- Show related inventory impact (what stock levels will change)
- Mobile-friendly (tablets for warehouse scanning)

**Components to Create**:
- `DocumentListPage` (server-paginated, filterable)
- `DocumentDetailPage` (with workflow visualization)
- `DocumentCreateWizard` (multi-step form)
- `DocumentStatusBadge` (color-coded status)
- `DocumentLineItemsTable` (editable in draft mode)
- `WorkflowTimeline` (audit trail visualization)
- `DocumentActionPanel` (context-sensitive buttons)

---

## Acceptance Criteria

- [ ] All API endpoints successfully integrated with real data
- [ ] No placeholder/mock data except in E2E tests
- [ ] Search/pagination working with backend server pagination
- [ ] Form validation matches backend business rules (stock availability, warehouse type requirements)
- [ ] All state managed via Zustand store (consistent with existing patterns)
- [ ] Components follow existing design system (spacing, colors, typography)
- [ ] Responsive design tested on desktop, tablet, mobile
- [ ] Accessibility: ARIA labels, keyboard navigation, color contrast
- [ ] Error handling: graceful error messages for API failures
- [ ] Loading states: spinners/skeletons for async operations
- [ ] Unit tests: 70%+ coverage of business logic
- [ ] E2E tests: happy path + edge cases for each feature

---

## Blocked By

None — this is the foundation tier. Can start immediately once designs are approved.

---

## Blocking

- **Tier 2** (Transaction History, Reservations, Cycle Counts) depends on this
- Any features requiring these warehouse/stock entities

---

## Related Documents

- **Planning**: `docs/design/inventory/PLANNING.md`
- **Mockups**: `docs/design/inventory/mockups/` (pending delivery)
- **Module Spec**: `docs/modules/inventory-management.md` (needs update)
- **Backend API**: Backend inventory service README
- **Architecture**: `docs/architecture/` (state management, API client)

---

## Implementation Notes

### State Management (Zustand)

Create stores for:
- `warehouseStore` — Selected warehouse, warehouse list cache
- `inventoryStore` — Stock data, filters, pagination
- `documentStore` — Document drafts, workflows
- `uiStore` — Modal visibility, loading states

Follow the existing pattern in `src/shared/stores/`.

### API Client

Generate or hand-craft TypeScript client from backend OpenAPI spec:
- All DTOs typed
- Error handling consistent with existing patterns
- Request/response logging for debugging

### Styling

- Use existing component library (Shadcn, Tailwind)
- Follow design tokens in `components.json`
- Ensure dark mode support (if applicable)

### Testing Strategy

- **Unit**: Form validation, state mutations, utility functions
- **Integration**: API calls, store interactions
- **E2E**: User workflows (create warehouse → stock in → view transaction)

---

## Estimation Breakdown

| Task | Days | Start | End |
|------|------|-------|-----|
| 1.1 Warehouse CRUD | 6 | Aug 5 | Aug 14 |
| 1.2 Stock Overview | 5 | Aug 15 | Aug 21 |
| 1.3 Stock Operations | 3 | Aug 22 | Aug 24 |
| 1.4 Document Workflow | 8 | Aug 25 | Sep 5 |
| **Total** | **22 days** | **Aug 5** | **Sep 5** |

*Note: 22 days over 5 weeks = ~4 days/week (assumes part-time or team distribution)*

---

## Success Metrics

- Zero blocking production bugs reported
- QA sign-off without critical issues
- Performance: API responses < 500ms, page load < 2s
- 95%+ uptime during testing
- Meets acceptance criteria 100%

---

## Questions / Assumptions

- [ ] Design mockups approved and available?
- [ ] Backend API responses final or subject to change?
- [ ] Feature flags for phased rollout needed?
- [ ] Mobile/tablet support priority vs. desktop?
- [ ] Dark mode required?
- [ ] Internationalization (i18n) scope?

---

**Created**: 2026-08-02  
**Last Updated**: 2026-08-02
