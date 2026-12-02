# Supabase setup checklist for Artisan's Corner

The source project expects these existing core resources:

1. Supabase Auth with email/password sign-in enabled.
2. `public.products` with `id` (UUID), `maker_id` (UUID), `name`, `description`, `price`, `category`, `image_url`, `maker_name`, `is_published`, and `created_at`.
3. `public.product_reviews` with `id`, `product_id` (text), `user_id` (UUID), `name`, `rating`, `comment`, and `created_at`.
4. `public.wishlists` with `id`, `user_id` (UUID), `product_id` (text), `created_at`, and a unique constraint on `(user_id, product_id)`.
5. A Storage bucket named `product-images`.

## Required RLS expectations

- `products`: public users may read published products; authenticated makers may create/update/delete only rows where `maker_id = auth.uid()`; a maker may read their own unpublished rows.
- `product_reviews`: public read is allowed; inserts require `user_id = auth.uid()`. The order migration adds a trigger that checks for a completed paid demo order.
- `wishlists`: each operation is restricted to rows where `user_id = auth.uid()`.
- `storage.objects`: public read is required for the public image URLs used by the storefront; authenticated insert/update/delete must be restricted to the first folder segment equal to `auth.uid()::text` and `bucket_id = 'product-images'`.

## Apply the marketplace extension

1. Open your Supabase project → SQL Editor.
2. Open `supabase/marketplace.sql` from this source ZIP.
3. Review it. It creates namespaced `marketplace_*` tables and functions, adds `products.stock_quantity`, enables RLS, and installs verified-order review enforcement.
4. Run it once. It is designed to be rerunnable for the objects it creates, but always review policies and privileges in your own project.
5. In Table Editor, verify the `marketplace_orders`, `marketplace_vendor_orders`, `marketplace_order_items`, and `marketplace_commission_ledger` tables exist.
6. Sign in as a test maker, publish a UUID-backed product with stock, and sign in as a test buyer to place a demo order.

## Storage policy example

For the `product-images` bucket, a maker upload policy should include both checks:

```sql
bucket_id = 'product-images'
AND (storage.foldername(name))[1] = auth.uid()::text
```

Use the same ownership condition in `WITH CHECK` for inserts/updates and in `USING` for updates/deletes. Public read is separate from upload permissions.

Never put a service-role key in `src/`, `.env` variables prefixed with `VITE_`, or any browser bundle.
