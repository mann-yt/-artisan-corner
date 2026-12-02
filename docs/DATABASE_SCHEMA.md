# Artisan's Corner database schema

This document records the current application entities and the additive order extension. Supabase Auth supplies identity; row-level security must be enabled for every user-owned table.

## Current core tables

| Table | Important fields | Purpose / access |
|---|---|---|
| `auth.users` | `id`, `email`, `created_at` | Supabase-managed buyer/maker identities |
| `products` | `id`, `maker_id`, `name`, `description`, `price`, `category`, `image_url`, `maker_name`, `is_published`, `created_at`, `stock_quantity` | Public published listings; makers write only their own rows |
| `product_reviews` | `id`, `product_id` (text), `user_id`, `name`, `rating`, `comment`, `created_at` | Product reviews; insert restricted to the signed-in user; marketplace migration adds verified-purchase trigger |
| `wishlists` | `id`, `user_id`, `product_id` (text), `created_at` | User-owned saved product IDs; unique per user/product |
| `storage.objects` | Supabase Storage metadata | `product-images` bucket; maker uploads confined to own user folder |

## Marketplace order extension

| Table | Purpose |
|---|---|
| `marketplace_orders` | Buyer order header, shipping-address snapshot, INR totals in paise, demo payment status |
| `marketplace_vendor_orders` | One vendor allocation per maker in a multi-vendor order |
| `marketplace_order_items` | Immutable product name, maker, unit-price, quantity and amount snapshot |
| `marketplace_commission_ledger` | Per-line 5% commission and maker net amount, in paise |

## Relationship diagram

```mermaid
erDiagram
  AUTH_USERS ||--o{ PRODUCTS : publishes
  AUTH_USERS ||--o{ PRODUCT_REVIEWS : writes
  AUTH_USERS ||--o{ WISHLISTS : owns
  AUTH_USERS ||--o{ MARKETPLACE_ORDERS : places
  MARKETPLACE_ORDERS ||--|{ MARKETPLACE_VENDOR_ORDERS : splits_into
  MARKETPLACE_ORDERS ||--|{ MARKETPLACE_ORDER_ITEMS : contains
  MARKETPLACE_VENDOR_ORDERS ||--|{ MARKETPLACE_ORDER_ITEMS : groups
  PRODUCTS ||--o{ MARKETPLACE_ORDER_ITEMS : snapshot_of
  MARKETPLACE_ORDER_ITEMS ||--|| MARKETPLACE_COMMISSION_LEDGER : records_fee
  AUTH_USERS ||--o{ MARKETPLACE_VENDOR_ORDERS : fulfils
  AUTH_USERS ||--o{ MARKETPLACE_COMMISSION_LEDGER : earns

  AUTH_USERS { uuid id PK }
  PRODUCTS { uuid id PK uuid maker_id FK numeric price int stock_quantity }
  PRODUCT_REVIEWS { uuid id PK text product_id uuid user_id FK int rating }
  WISHLISTS { uuid id PK uuid user_id FK text product_id }
  MARKETPLACE_ORDERS { uuid id PK uuid buyer_id FK bigint subtotal_paise bigint commission_paise bigint total_paise text status }
  MARKETPLACE_VENDOR_ORDERS { uuid id PK uuid order_id FK uuid maker_id FK bigint vendor_amount_paise }
  MARKETPLACE_ORDER_ITEMS { uuid id PK uuid order_id FK uuid vendor_order_id FK uuid product_id FK bigint unit_price_paise int quantity }
  MARKETPLACE_COMMISSION_LEDGER { uuid id PK uuid order_item_id FK uuid maker_id FK bigint commission_paise }
```

## Rules and calculations

- Cart prices are never trusted for checkout. `place_demo_order` re-reads current product prices and publication state from PostgreSQL.
- The function locks product rows (`FOR UPDATE`), checks stock and decrements it in the same transaction to prevent overselling.
- The demo commission is 5% of each line subtotal before any tax/shipping. Currency is INR; money is stored as integer paise. Each line commission is rounded separately, and vendor amount equals line subtotal minus commission.
- Order, vendor-order, item and ledger rows are created in one database transaction. Cancellation before payment restores reserved stock. Repeated payment-confirmation calls are idempotent.
- `confirm_demo_payment` is a coursework-only simulated callback. It is NOT a verified Razorpay/Stripe webhook and does not collect money or transfer vendor payouts.
- A review insert is accepted only when the same buyer has a paid demo order containing that product.
- Static sample catalogue products use numeric IDs and are preview-only; checkout accepts only UUID products stored in `public.products`.

See `../supabase/marketplace.sql` for the additive SQL used by the demo order feature.
