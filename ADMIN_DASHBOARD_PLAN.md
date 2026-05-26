# Admin Dashboard — Feature & Views Plan

## Context

The API supports multiple independent shops (bar, merchandise, VIP/events) across a single platform. No admin layer exists yet — no auth, no CRUD endpoints, no role management. This document outlines what views to build and what new API work each requires.

---

## 1. Dashboard / Home

**What it shows:** High-level snapshot of the business at a glance.

### Widgets
- Total orders today / this week / this month
- Revenue today / this week / this month (sum of `order_payments.payment_total` where `payment_status = 'success'`)
- Orders by status (pending / confirmed / processing / fulfilled / cancelled) — pie or bar chart
- Orders by shop
- Recent orders feed (last 10–20)
- Waitlist signups count
- Low stock alerts (products where `stock <= threshold`)

### New API endpoints needed
- `GET /admin/stats/overview` — aggregated counts and totals
- `GET /admin/stats/revenue?period=day|week|month`
- `GET /admin/stats/orders-by-status`
- `GET /admin/stats/low-stock?threshold=5`

---

## 2. Orders Management

### 2a. Orders List View
- Table with: `order_no`, `customer_name`, `phone`, `email`, `table_code`, `total`, `payment_status`, `order_status`, `shop`, `created_at`
- Filters: by shop, by `order_status`, by `payment_status`, by date range
- Search: by `order_no`, customer name, phone, email
- Pagination

### 2b. Order Detail View
- Customer info (name, email, phone)
- Line items from `order_items` joined with `products` (product name, qty, price)
- Payment info from `order_payments` (method, status, trx_id, amount)
- Table code / VIP table assigned
- Car pass allocated (from `booking_car_passes` + `car_passes`)
- Order status change control (dropdown: confirmed → processing → fulfilled / cancelled)
- Button: Resend confirmation email

### 2c. Actions
- Manually update `order_status`
- Manually mark `payment_status` (for edge cases / reconciliation)
- Export orders to CSV

### New API endpoints needed
- `GET /admin/orders` — paginated, filtered list
- `GET /admin/orders/:orderNo` — full detail with items, payments, car pass
- `PATCH /admin/orders/:orderNo/status` — update `order_status`
- `PATCH /admin/orders/:orderNo/payment-status` — manual payment override
- `POST /admin/orders/:orderNo/resend-email`
- `GET /admin/orders/export` — CSV download

---

## 3. Products & Stock Management

### 3a. Products List View
- Table with: name, category, shop, price, discount price, stock, `is_active`
- Filter by shop, category (`bar` / `merchandise` / `vip`), active/inactive
- Search by name
- Quick stock edit (inline)
- Toggle active/inactive

### 3b. Product Detail / Edit View
- Edit: name, slug, price, discount_price, stock, category, `is_active`
- For VIP products: edit `vip_product_details` (description, seats, initial_stock, badge JSON) and `vip_product_inclusions` (label/value list, reorderable)

### 3c. Create Product
- Form with all product fields
- Category selector (pulls from `product_categories`)
- If category `section = 'vip'`: show VIP details sub-form and inclusions builder

### 3d. Stock Adjustments
- Simple stock in/out form per product (add or subtract quantity with a reason note)
- Stock history log (if you add a `stock_adjustments` table — recommended)

### 3e. Categories
- List all `product_categories` with section, name, slug
- Create / edit / delete category

### New API endpoints needed
- `GET /admin/products` — paginated, filtered
- `GET /admin/products/:id`
- `POST /admin/products`
- `PATCH /admin/products/:id`
- `DELETE /admin/products/:id` (soft delete via `is_active`)
- `PATCH /admin/products/:id/stock` — adjust stock
- `GET /admin/categories`
- `POST /admin/categories`
- `PATCH /admin/categories/:id`
- `DELETE /admin/categories/:id`

---

## 4. Shops Management

### 4a. Shops List View
- Table: name, slug, `is_active`, created_at
- Toggle active/inactive per shop
- Link to view that shop's products

### 4b. Shop Detail / Edit View
- Edit name, slug, `is_active`
- View products belonging to this shop

### 4c. Create Shop

### New API endpoints needed
- `GET /admin/shops`
- `GET /admin/shops/:id`
- `POST /admin/shops`
- `PATCH /admin/shops/:id`
- `PATCH /admin/shops/:id/toggle-active`

---

## 5. VIP / Events Management

This section is a focused layer on top of Products for the `vip` section.

### 5a. VIP Events List
- List VIP products with: name, price, seats, stock, `is_active`
- Link to manage table inventory

### 5b. Table Inventory View
- Table showing `vip_tables_inventory`: `table_code`, `pool` (reserved/general), `status` (available/reserved/sold), linked order
- Filter by status, pool
- Manually release a table (set status back to `available`, clear `reserved_by_order`)
- Bulk release expired reservations

### 5c. Seating Overview
- Visual summary: total seats, available, reserved, sold per VIP product

### New API endpoints needed
- `GET /admin/vip/tables` — inventory list with filters
- `PATCH /admin/vip/tables/:id/release` — manually release a table
- `POST /admin/vip/tables/bulk-release-expired`
- `GET /admin/vip/seating-summary`

---

## 6. Payments & Transactions

### 6a. Payments List View
- Table: `order_ref`, `trx_id`, `payment_method`, `payment_status`, `payment_total`, `created_at`
- Filter by method (mpesa/card), status (success/failed), date range
- Search by `order_ref` or `trx_id`

### 6b. Transactions Log
- Raw view of `transactions` table: reference, trans_code, amount, created_at
- Useful for M-Pesa reconciliation

### 6c. Failed Payments
- Dedicated view of `order_payments` where `payment_status = 'failed'`
- Shows associated order and customer info
- Option to flag for manual follow-up

### New API endpoints needed
- `GET /admin/payments` — paginated, filtered
- `GET /admin/transactions` — raw transaction log
- `GET /admin/payments/failed`

---

## 7. Waitlist Management

### 7a. Waitlist View
- Table: user_name, user_email, user_phone, created_at
- Slot count: current signups vs 500 cap
- Search / filter
- Export to CSV (for marketing outreach)
- Delete entry (if someone requests removal)

### 7b. Slot Controls
- View/edit max slot limit (if you make it configurable)
- Toggle waitlist open/closed

### New API endpoints needed
- `GET /admin/waitlist` — paginated list
- `DELETE /admin/waitlist/:id`
- `GET /admin/waitlist/export` — CSV

---

## 8. Car Passes Management

### 8a. Car Pass Inventory
- List all `car_passes`: pass_code, status (available/allocated/used/expired), description
- Filter by status
- Create new passes (bulk or single)
- Mark as expired manually

### 8b. Allocations View
- Join `booking_car_passes` with `orders` and `car_passes`
- Shows: order_no, customer, pass_code, allocated_at, used_at, expires_at
- Filter by status

### New API endpoints needed
- `GET /admin/car-passes`
- `POST /admin/car-passes` (single or bulk create)
- `PATCH /admin/car-passes/:id`
- `GET /admin/car-passes/allocations`

---

## 9. Authentication (Required Before Everything Else)

No admin auth exists. This must be built first.

### What to build
- Admin user table (username/email, hashed password, role)
- `POST /admin/auth/login` — returns JWT
- JWT middleware that protects all `/admin/*` routes
- Role field for future multi-role support (superadmin, staff, etc.)

The JWT and bcryptjs packages are already installed — they just need to be wired up.

---

## Build Order Recommendation

| Phase | What to build | Why |
|-------|--------------|-----|
| 1 | Admin auth (login + JWT middleware) | Gates everything else |
| 2 | Orders list + detail + status update | Highest operational value |
| 3 | Products list + stock edit + toggle active | Core catalog management |
| 4 | Dashboard stats | Needs orders + products data to be meaningful |
| 5 | VIP table inventory + release | Event-day operations |
| 6 | Payments + transactions views | Reconciliation / support |
| 7 | Shops management | Lower change frequency |
| 8 | Waitlist + car passes | Supplementary |

---

## Notes on API Structure

All admin endpoints should sit under `/api/v2/admin/` (or a dedicated `/api/admin/`) and be protected by a JWT auth middleware applied at the router level. This keeps them cleanly separated from the public-facing v1/v2 routes.

Because this is a multi-shop platform, include `shop_id` as a standard filter across all list endpoints so a shop-level admin can be scoped in future.
