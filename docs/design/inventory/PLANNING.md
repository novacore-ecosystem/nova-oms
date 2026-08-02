# Inventory Management Admin Module - Frontend Planning Document

**Status**: Planning Phase  
**Prepared**: 2026-08-02  
**Backend Redesign**: Completed (latest commit: refactor warehouse creation workflow)

---

## Executive Summary

The Inventory backend has undergone a significant redesign with a solid domain model and phase-based implementation approach (Phase 1: Stock In/Out, Phase 2: Warehouse Transfers, Phase 3: Cycle Counts). The frontend must now align with these new capabilities and workflows.

This planning document establishes:
- **API Readiness**: Which endpoints are available for integration
- **Feature Roadmap**: Prioritized frontend tasks by business area
- **Dependencies**: Critical paths and blocking tasks
- **UX Opportunities**: Areas for improvement after the backend redesign
- **Design Assets Location**: Where UI mockups will be stored

---

## Part 1: Backend API Readiness Analysis

### Available Endpoints (Fully Implemented)

#### Warehouse Management
| Endpoint | Method | Status | Use Case | Priority |
|----------|--------|--------|----------|----------|
| `/warehouses` | POST | ✅ Ready | Create new warehouse with auto-generated storage zone | **High** |
| `/warehouses` | GET | ✅ Ready | Search/list all warehouses with filtering | **High** |
| `/warehouses/{id}` | GET | ✅ Ready | Retrieve warehouse details (zones, capabilities, capacity) | **High** |

**Capability Support**: Receives, Shipping, Reservation, Transfer, Picking, Returns, Negative Stock allowance all configurable per warehouse.

#### Inventory Stock Management
| Endpoint | Method | Status | Use Case | Priority |
|----------|--------|--------|----------|----------|
| `/inventories/{id}` | GET | ✅ Ready | Get current stock levels (on-hand, reserved, incoming, outgoing, damaged) | **High** |
| `/inventories/search` | GET | ✅ Ready | Search inventory by product, warehouse, status | **High** |
| `/inventories/{id}/stock-in` | POST | ✅ Ready | Increase stock with reason tracking | **High** |
| `/inventories/{id}/stock-out` | POST | ✅ Ready | Decrease stock (direct deduction without reservation) | **High** |
| `/inventories/{id}/adjust-stock` | POST | ✅ Ready | Correct stock to known value (after physical count) | **High** |
| `/inventories/product/{productId}` | GET | ✅ Ready | Get all warehouse stock for a single product | **Medium** |

**Stock States Tracked**: On-hand, Reserved, Incoming, Outgoing, Damaged, with Safety Stock, Reorder Point, and Max Stock thresholds.

#### Inventory Document Workflow
| Endpoint | Method | Status | Use Case | Priority |
|----------|--------|--------|----------|----------|
| Create Receipt Document | POST | ✅ Ready | Inbound goods, auto-generated document number | **High** |
| Create Issue Document | POST | ✅ Ready | Outbound goods | **High** |
| Create Transfer Document | POST | ✅ Ready | Inter-warehouse movements (two-way validation) | **High** |
| Create Adjustment Document | POST | ✅ Ready | Inventory corrections | **High** |
| Create Return Document | POST | ✅ Ready | Customer/supplier returns | **Medium** |
| Submit/Approve/Complete Workflow | POST | ✅ Ready | Draft → PendingApproval → Approved → Completed | **High** |
| Cancel Document | POST | ✅ Ready | Revert documents (rules: cannot cancel completed) | **High** |

**Document Types Supported**: Receipt, Issue, Transfer, Adjustment, Return, CycleCount, Production, Consumption

#### Transaction History & Audit
| Endpoint | Method | Status | Use Case | Priority |
|----------|--------|--------|----------|----------|
| `/inventories/{id}/transactions` | GET | ✅ Ready | View complete transaction ledger (immutable history) | **High** |
| `/{id}/history` | GET | ✅ Ready | View audit trail with timestamps and user info | **Medium** |

**Transaction Types**: Receipt, Reservation, ReleaseReservation, Deduction, TransferIn, TransferOut, Adjustment, Return, Production, Consumption, Damage, Restore, CycleCount

#### Cycle Count Workflow
| Endpoint | Method | Status | Use Case | Priority |
|----------|--------|--------|----------|----------|
| Create Count | POST | ✅ Ready | Initiate physical count session | **Medium** |
| Add Items | POST | ✅ Ready | Bulk add inventory items to count | **Medium** |
| Record Count | POST | ✅ Ready | Record actual quantities during counting | **Medium** |
| Submit/Approve/Complete | POST | ✅ Ready | Draft → Counting → PendingApproval → Approved → Completed | **Medium** |

#### Stock Reservations
| Endpoint | Method | Status | Use Case | Priority |
|----------|--------|--------|----------|----------|
| Create Reservation | POST | ✅ Ready | Reserve stock for orders (Pending → Reserved → Committed states) | **Medium** |
| Confirm/Commit/Release/Expire | POST | ✅ Ready | Workflow state transitions | **Medium** |

**Reference Types Supported**: Order, RMA, Transfer, ManualReservation

---

### Endpoints Not Yet Exposed (Backend Ready, Frontend Can Request)

These capabilities exist in domain/services but may not have REST endpoints yet:

- **Lot/Serial Tracking**: Track inventory by lot number and serial numbers (ProductVariation tracking)
- **Zone Management**: Create/update warehouse zones (receiving, storage, picking, packing, shipping, returns, damaged, QC, cold storage, hazardous, transit)
- **Negative Stock Configuration**: Per-warehouse setting to allow overselling
- **Capacity Planning**: Warehouse and zone capacity utilization tracking
- **Damage Management**: Mark stock as damaged, restore damaged stock
- **Stock Thresholds**: Safety stock, reorder point, maximum stock per inventory item

**Recommendation**: Request backend team to expose these through REST endpoints before frontend development starts.

---

### Known Gaps or Backend Work Needed

None identified at this time. Backend appears feature-complete for Phase 1-3 inventory operations.

---

## Part 2: Frontend Feature Roadmap

Features are organized by **business capability** rather than page. Each capability may span multiple UI screens.

### Priority Tier 1 - Critical Path (Weeks 1-3)

#### 1.1 Warehouse Management Dashboard & CRUD

**Objective**: Provide complete warehouse lifecycle management from single source.

**Backend APIs**: `POST /warehouses`, `GET /warehouses`, `GET /warehouses/{id}`

**Key Features**:
- [ ] List warehouses with quick-view (code, name, type, status, zone count, capacity utilization)
- [ ] Create warehouse with address fields (country, state/province, city, district, ward, street, postal code)
- [ ] Warehouse type selector (DistributionCenter, FulfillmentCenter, RetailStore, TransitHub, ReturnCenter, Manufacturing, Supplier, ColdStorage, Virtual)
- [ ] Edit warehouse details (name, description, priority, contact, location coordinates)
- [ ] Configure warehouse capabilities (receiving, shipping, reservation, transfer, picking, returns, allow negative stock)
- [ ] Status transitions (Activate, Deactivate, Maintenance, Close)
- [ ] View warehouse zones (Receiving, Storage, Picking, Packing, Shipping, Return, Damaged, QC, ColdStorage, Hazardous, Transit)
- [ ] Zone management: create/edit/delete zones with type, capacity, temperature/humidity ranges, picking strategy (FIFO/LIFO/FEFO), allow mixed lots

**Dependencies**: None - this is the foundation

**Blocking**: Warehouse MUST exist before inventory operations

**Complexity**: Medium  
**Estimate**: 5-7 days

---

#### 1.2 Inventory Stock Overview & Quick Actions

**Objective**: Real-time visibility into all warehouse stock levels at a glance.

**Backend APIs**: `GET /inventories/search`, `GET /inventories/{id}`, `GET /inventories/product/{productId}`

**Key Features**:
- [ ] Grid view: Warehouse × Product variant matrix with availability indicators
- [ ] Per-inventory stock display (on-hand, reserved, incoming, outgoing, damaged)
- [ ] Quick-view card: Available quantity (on-hand minus reserved), reorder status (below/at/above thresholds)
- [ ] Search/filter by product, warehouse, status, SKU
- [ ] Bulk actions: adjust stock, update thresholds, export to CSV
- [ ] Low-stock alert visualization (safety stock, reorder point triggers)
- [ ] Status indicators for each inventory (Active, Inactive, Blocked, Archived)

**Dependencies**: Warehouse Management must be completed first

**Blocking**: None

**Complexity**: Medium  
**Estimate**: 5-6 days

---

#### 1.3 Stock In / Stock Out Operations

**Objective**: Simple, fast stock quantity adjustments with full audit trail.

**Backend APIs**: `POST /inventories/{id}/stock-in`, `POST /inventories/{id}/stock-out`, `POST /inventories/{id}/adjust-stock`

**Key Features**:
- [ ] Quick-entry forms: warehouse + product + quantity + reason
- [ ] Real-time validation: sufficient stock for out-operations
- [ ] Transaction confirmation with before/after quantities
- [ ] Reason/description tracking (printed on documents)
- [ ] Undo via adjustment document (within audit trail)
- [ ] Batch operations: upload CSV for bulk stock-in/out
- [ ] Transaction history for each operation (immutable ledger view)

**Dependencies**: Inventory Stock Overview

**Blocking**: None

**Complexity**: Low  
**Estimate**: 3-4 days

---

#### 1.4 Document Workflow Dashboard

**Objective**: Unified control center for all inventory documents (receipt, issue, transfer, adjustment, return, cycle count).

**Backend APIs**: Document CRUD endpoints (create, submit, approve, complete, cancel)

**Key Features**:
- [ ] Document type selector (Receipt, Issue, Transfer, Adjustment, Return, CycleCount, Production, Consumption)
- [ ] Create new document with auto-generated number
- [ ] Draft editing: add/remove/edit line items before submission
- [ ] Submit for approval (Draft → PendingApproval)
- [ ] Approve with user tracking (who, when)
- [ ] Complete to finalize (triggers inventory updates)
- [ ] Cancel with rollback (with restrictions on completed documents)
- [ ] Status pipeline visualization (Draft → PendingApproval → Approved → Completed)
- [ ] View audit trail: creation, submission, approval, completion timestamps and users
- [ ] Bulk import: create multiple documents from template/CSV

**Dependencies**: Warehouse Management

**Blocking**: Transfer requires two warehouses to be selected

**Complexity**: High  
**Estimate**: 8-10 days

---

### Priority Tier 2 - High Value (Weeks 4-5)

#### 2.1 Transaction History & Audit Trail

**Objective**: Complete immutable ledger of all stock movements for compliance and troubleshooting.

**Backend APIs**: `GET /inventories/{id}/transactions`, `GET /inventories/{id}/history`

**Key Features**:
- [ ] Transaction list: all movements (Receipt, Deduction, Transfer, Adjustment, etc.)
- [ ] Per-transaction view: before/after quantities, linked document/reservation, description
- [ ] Filter by date, type, warehouse, product, user
- [ ] Export to CSV/PDF for compliance reporting
- [ ] Traceback: link transaction → document → approval user
- [ ] Analytics: daily/weekly/monthly movement volume by type
- [ ] Anomaly detection: flag unusual quantities or patterns

**Dependencies**: Document Workflow Dashboard, Stock In/Out

**Blocking**: None

**Complexity**: Medium  
**Estimate**: 5-6 days

---

#### 2.2 Stock Reservation & Fulfillment

**Objective**: Manage stock reservations for orders and other references (RMA, transfers, manual holds).

**Backend APIs**: Reservation workflow endpoints (create, confirm, commit, release, expire, cancel)

**Key Features**:
- [ ] Reserve stock by warehouse + product + quantity
- [ ] Reference type: link reservation to Order, RMA, Transfer, or Manual
- [ ] Expiration tracking: auto-expire old reservations
- [ ] Workflow: Pending → Reserved → Committed states
- [ ] Release/cancel with reason tracking
- [ ] View active reservations per warehouse
- [ ] Fulfill via document (reservation → commitment → deduction)
- [ ] Alerts for expired reservations

**Dependencies**: Inventory Stock Overview

**Blocking**: None

**Complexity**: Medium  
**Estimate**: 5-6 days

---

#### 2.3 Cycle Count Operations

**Objective**: Physical inventory count with variance detection and automatic adjustment.

**Backend APIs**: Cycle Count workflow endpoints (create, add items, record count, approve, complete)

**Key Features**:
- [ ] Initiate count session per warehouse
- [ ] Bulk add inventory items (by zone, product category, or manual selection)
- [ ] Mobile-friendly count entry (quantity → variance calculation)
- [ ] Variance report: expected vs. actual with variance % and quantity
- [ ] Auto-adjustment: apply variance to inventory after approval
- [ ] Count status pipeline (Draft → Counting → PendingApproval → Approved → Completed)
- [ ] Recount zones with discrepancies
- [ ] Generate cycle count document for audit trail

**Dependencies**: Warehouse Management, Inventory Stock Overview

**Blocking**: None

**Complexity**: High  
**Estimate**: 7-8 days

---

#### 2.4 Damage & Return Management

**Objective**: Track damaged stock and returns workflow separately from normal inventory.

**Backend APIs**: Damage marking endpoints, Return document workflow

**Key Features**:
- [ ] Mark inventory as damaged (moves to DamagedQuantity)
- [ ] Restore damaged stock back to on-hand
- [ ] Return document creation (linked to supplier/customer)
- [ ] Damage reason tracking (impact analysis)
- [ ] RMA (Return Material Authorization) tracking
- [ ] Return condition assessment (resellable vs. scrap)
- [ ] Return disposition (restock, scrap, repair)

**Dependencies**: Stock In/Out, Document Workflow

**Blocking**: None

**Complexity**: Medium  
**Estimate**: 5-6 days

---

### Priority Tier 3 - Value-Add (Future Phases)

#### 3.1 Advanced Reporting & Analytics

- Inventory valuation by warehouse
- Stock turnover rate by product
- Receiving efficiency (dock-to-shelf time)
- Zone utilization heatmap
- Demand forecasting integration
- Inventory aging report (FIFO/LIFO valuation)

**Complexity**: High | **Estimate**: 10+ days

---

#### 3.2 Zone & Lot Management

- Multi-zone picking optimization
- Lot/serial number tracking (batch control)
- Expiration date management (FEFO picking)
- Quality control zone workflows
- Cold chain monitoring (temp/humidity alerts)

**Complexity**: High | **Estimate**: 12+ days

---

#### 3.3 Notifications & Alerts

- Low-stock alerts (safety stock triggers)
- Expiration warnings
- Approval pending notifications
- Receiving schedule updates
- Anomaly detection (unusual movement patterns)

**Complexity**: Medium | **Estimate**: 4-5 days

---

#### 3.4 Mobile-First Picking & Receiving

- Barcode/QR scanning for stock operations
- Mobile picking list with zone optimization
- Receiving confirmation via mobile
- Damage reporting in field
- Real-time sync

**Complexity**: High | **Estimate**: 15+ days

---

## Part 3: Dependencies & Critical Path

```
┌─────────────────────────────────────────────────────────────┐
│ TIER 1: FOUNDATION LAYER                                    │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────────┐                                   │
│  │ 1.1 Warehouse Mgmt   │ ◄──── BLOCKING DEPENDENCY         │
│  │ (CRUD + Zones)       │                                   │
│  └──────────┬───────────┘                                   │
│             │                                                │
│             ├──────────────┬──────────────────┐             │
│             │              │                  │             │
│    ┌────────▼──┐  ┌────────▼──┐  ┌──────────▼───┐         │
│    │ 1.2       │  │ 1.3       │  │ 1.4          │         │
│    │Inventory  │  │ Stock In/ │  │ Document     │         │
│    │Overview   │  │ Stock Out │  │ Workflow     │         │
│    └─────┬─────┘  └───────────┘  └──────────────┘         │
│          │                                                 │
├──────────┼─────────────────────────────────────────────────┤
│ TIER 2: OPERATIONAL LAYER                                  │
├──────────┼─────────────────────────────────────────────────┤
│          │                                                 │
│    ┌─────▼────────┐  ┌──────────────┐  ┌──────────────┐  │
│    │ 2.1          │  │ 2.2          │  │ 2.3          │  │
│    │ Transaction  │  │ Reservation  │  │ Cycle Count  │  │
│    │ History      │  │ Mgmt         │  │              │  │
│    └──────────────┘  └──────────────┘  └──────────────┘  │
│                                                            │
│                  ┌──────────────┐                          │
│                  │ 2.4          │                          │
│                  │ Damage &     │                          │
│                  │ Returns      │                          │
│                  └──────────────┘                          │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

**Critical Path** (Must complete in order):
1. Warehouse Management (days 1-7) — **blocking everything**
2. Inventory Overview (days 8-13) — **prerequisite for operations**
3. Stock In/Out (days 14-17) — **quick wins, daily operations**
4. Document Workflow (days 18-27) — **complex, orchestrates other flows**

**Parallel Tracks** (Can work in parallel after dependencies):
- Transaction History (after documents complete)
- Reservations (depends only on inventory overview)
- Cycle Count (depends only on warehouse + inventory overview)
- Damage & Returns (depends on stock operations)

---

## Part 4: UI/UX Improvement Opportunities

Based on the backend redesign and new domain model, consider these improvements over legacy UI:

### Navigation & Information Architecture

**Current State** (Assumed): Likely flat inventory list without clear context

**Improvements**:
- **Warehouse-centric navigation**: Organize by warehouse first, then sub-features (stock, documents, zones)
- **Breadcrumb trails**: User always knows which warehouse context they're in
- **Quick-jump navigation**: Fast switching between warehouses and common operations
- **Persistent warehouse selector**: Remember selected warehouse across sessions

---

### Workflow Visualization

**Current State**: Likely forms without clear state progression

**Improvements**:
- **Status pipeline cards**: Visual representation of Draft → Approved → Completed states
- **Timeline view**: Show each document's journey (created → submitted → approved → completed)
- **Pending actions badge**: Count of items awaiting user action (approvals, confirmations)
- **Progress indicators**: On-screen feedback during long operations

---

### Stock Display & Comprehension

**Current State**: Likely single "quantity" field without breakdown

**Improvements**:
- **Stacked bar chart**: Visual breakdown of on-hand, reserved, incoming, outgoing, damaged
- **Color-coded status**: Green (healthy), yellow (low stock), red (critical/overstock)
- **Threshold visualization**: Show reorder point and safety stock levels on quantity displays
- **Negative stock indicator**: Explicit warning if warehouse allows negative stock
- **Available vs. Committed**: Separate display for truly available stock vs. reserved

---

### Data Entry & Validation

**Current State**: Likely post-validation with error messages

**Improvements**:
- **Real-time validation**: Immediate feedback on inventory availability (prevent over-deduction)
- **Smart defaults**: Pre-populate warehouse/product from context, auto-suggest reasons
- **Bulk operations**: CSV import for batch stock-in, batch document creation
- **Undo/rollback**: Clear reversal paths for mistakes (via adjustment documents)
- **Reason picker**: Dropdown of common stock movement reasons (damage, counting discrepancy, received shipment, etc.)

---

### Search & Filtering

**Current State**: Likely basic text search

**Improvements**:
- **Multi-faceted filtering**: By warehouse, product, status, date range, user, transaction type
- **Saved filters**: User-defined searches for common queries (e.g., "low stock in DC-01")
- **Advanced search**: SKU lookup, date range by creation/approval/completion
- **Global search**: Product name + SKU + warehouse code from one input
- **Filter memory**: Remember last used filters per page

---

### Reporting & Export

**Current State**: Possibly no export capability

**Improvements**:
- **Multi-format export**: CSV, Excel (with formatting), PDF (for compliance)
- **Scheduled reports**: Daily/weekly inventory reconciliation, variance reports
- **Custom columns**: User-configurable report layout
- **Compliance certifications**: Audit-trail exports with approval signatures
- **Variance reports**: Physical count vs. system variance visualization

---

### Mobile & Accessibility

**Current State**: Likely desktop-only

**Improvements**:
- **Responsive design**: Full feature access on tablet (zone picking, receiving)
- **Offline capability**: View documents without connectivity (if architecture allows)
- **Barcode scanning**: QR/barcode input for fast receiving and cycle count
- **Large touch targets**: Buttons and inputs sized for gloved warehouse operators
- **High contrast**: Accessibility for bright warehouse lighting
- **Voice input**: Dictation support for cycle count and receiving

---

## Part 5: Folder Structure for UI Design Assets

### Recommended Location

Store UI mockups and design assets in the Admin frontend repository at:

```
admin-frontend/docs/design/inventory/
├── MOCKUPS.md                           # Index of all mockups
├── PLANNING.md                          # This document
├── mockups/
│   ├── 01-warehouse-dashboard.png
│   ├── 02-inventory-overview.png
│   ├── 03-document-workflow.png
│   ├── 04-cycle-count.png
│   └── ...
├── design-system/
│   ├── color-palette.md
│   ├── typography.md
│   ├── components.md
│   └── responsive.md
└── flows/
    ├── warehouse-creation-flow.md
    ├── document-approval-flow.md
    └── stock-adjustment-flow.md
```

### Naming Convention for Mockups

- **Prefix with number**: Indicates implementation order (01, 02, 03...)
- **Feature name**: Clear, lowercase, hyphenated (e.g., `warehouse-dashboard`, `cycle-count-mobile`)
- **Variant suffix** (if applicable): `-desktop`, `-tablet`, `-mobile`

### MOCKUPS.md Index

Create a top-level index that links to each mockup with:
- Feature name and objective
- Related backend APIs
- Current implementation status
- Design review checklist
- Known revisions or pending changes

---

## Part 6: Implementation Timeline Summary

```
Week 1    [████████] Warehouse Management (1.1)
Week 2    [████████] Inventory Overview (1.2) + Stock In/Out (1.3 partial)
Week 3    [████████] Stock In/Out complete (1.3) + Document Workflow start (1.4 partial)
Week 4    [████████] Document Workflow complete (1.4) + Transaction History (2.1 partial)
Week 5    [████████] Transaction History complete (2.1) + Reservations (2.2) + Cycle Count (2.3 partial)
Week 6+   [████] Cycle Count complete + Damage/Returns (2.4) + Tier 3 features begin
```

**Total Estimate for Tier 1+2**: 5-6 weeks with one full-time frontend engineer

---

## Part 7: Deliverables Checklist

Before starting frontend implementation, confirm:

### ✅ Backend Readiness
- [ ] All Tier 1 APIs have REST endpoints (not just domain services)
- [ ] API documentation is complete (Swagger/OpenAPI)
- [ ] Authentication/authorization policies are defined per endpoint
- [ ] Error response formats are documented and consistent
- [ ] Rate limiting and pagination parameters are defined
- [ ] Zone management endpoints are exposed (currently missing)

### ✅ Design Readiness
- [ ] Two UI mockups have been provided and reviewed
- [ ] Design system/component library is documented
- [ ] Responsive breakpoints are defined (mobile, tablet, desktop)
- [ ] Accessibility requirements are documented (WCAG level)
- [ ] Dark/light theme variants (if applicable) are provided

### ✅ Project Readiness
- [ ] Frontend repository is prepared with folder structure
- [ ] Design assets folder location is created (`docs/design/inventory/`)
- [ ] Development environment is configured (Node, build tools, etc.)
- [ ] API client/SDK is generated or hand-crafted
- [ ] Test infrastructure is in place (unit tests, integration tests, E2E)
- [ ] CI/CD pipeline is configured

### ✅ Team Readiness
- [ ] Frontend developer(s) are assigned
- [ ] Backend team is available for questions/changes
- [ ] Product manager has approved scope and priorities
- [ ] QA/testing strategy is documented

---

## Appendix: API Reference Quick Lookup

### Stock Operations
- **Stock In**: `POST /inventories/{id}/stock-in` → `{ quantity, reason }`
- **Stock Out**: `POST /inventories/{id}/stock-out` → `{ quantity, reason }`
- **Adjust**: `POST /inventories/{id}/adjust-stock` → `{ newQuantity }`

### Document Workflow
- **Create**: `POST /documents` → document with type, warehouses, items
- **Submit**: `POST /documents/{id}/submit`
- **Approve**: `POST /documents/{id}/approve`
- **Complete**: `POST /documents/{id}/complete`
- **Cancel**: `POST /documents/{id}/cancel`

### Search & Retrieve
- **Inventories**: `GET /inventories/search?warehouse=&product=&status=`
- **Warehouses**: `GET /warehouses?type=&status=`
- **Transactions**: `GET /inventories/{id}/transactions`

### Reservations (Tier 2)
- **Create**: `POST /reservations` → `{ inventoryId, quantity, type, referenceType, referenceId }`
- **Confirm**: `POST /reservations/{id}/confirm`
- **Commit**: `POST /reservations/{id}/commit`
- **Release**: `POST /reservations/{id}/release`
- **Expire**: `POST /reservations/{id}/expire`

---

**Document Version**: 1.0  
**Last Updated**: 2026-08-02  
**Next Review**: After mockup delivery and initial feedback
