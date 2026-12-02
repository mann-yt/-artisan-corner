# Deployment and mentor-submission checklist

## 1. Local source and build

- [ ] Extract this ZIP into a clean project folder.
- [ ] Create `.env` from `.env.example` and confirm the Supabase URL/key are correct.
- [ ] Run `npm ci`.
- [ ] Run `npm test`.
- [ ] Run `npm run lint` and resolve warnings/errors.
- [ ] Run `npm run build` and confirm `dist/` is produced.
- [ ] Run `npm run dev` and test the home, product, auth, account and maker dashboard routes.

## 2. Supabase setup

- [ ] Confirm Auth email/password sign-in is enabled.
- [ ] Confirm core tables `products`, `product_reviews`, and `wishlists` exist with RLS enabled.
- [ ] Confirm product ownership policies use `maker_id = auth.uid()` for maker writes.
- [ ] Confirm wishlist policies restrict every operation to `user_id = auth.uid()`.
- [ ] Confirm review reads are allowed and review inserts require `user_id = auth.uid()`.
- [ ] Confirm `product-images` bucket is public for display, but uploads are restricted to the signed-in user's folder.
- [ ] Read and apply `supabase/marketplace.sql` once to add stock, demo orders, vendor allocations and a commission ledger.
- [ ] Test order placement with two authenticated test accounts and at least two maker-owned products.
- [ ] Test stock reservation, insufficient stock, cancellation stock release, duplicate payment-confirmation retries, and cross-user order visibility.
- [ ] Test that a review is rejected without a completed paid demo order and accepted for the buyer's purchased product.

## 3. Buyer workflow

- [ ] Register/sign in as a buyer.
- [ ] Add a published Supabase product to cart; static sample products are preview-only.
- [ ] Refresh and confirm cart remains in the browser.
- [ ] Add/remove wishlist items; refresh and sign in again to confirm account wishlist persistence.
- [ ] Complete the demo checkout with a test address; confirm the UI clearly states that no real payment was collected.
- [ ] Confirm the order appears in Account → My Orders.
- [ ] Submit a review for a product included in a paid demo order.

## 4. Maker workflow

- [ ] Sign in as a maker.
- [ ] Add a product with name, description, positive price, stock quantity and image.
- [ ] Confirm the database row is published and the image URL points to `product-images`.
- [ ] Edit product details and stock; verify the storefront updates.
- [ ] Delete only a test product and confirm it disappears from the catalogue.
- [ ] Confirm maker dashboard shows orders and 5% commission/vendor amount for demo orders.
- [ ] Attempt to access another maker's product/order data and verify RLS blocks it.

## 5. Hosting (Vercel)

1. Push the verified source to the connected GitHub repository.
2. In Vercel, open the project connected to that repository.
3. Confirm the root directory contains `package.json`.
4. Build command: `npm run build`.
5. Output directory: `dist`.
6. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under Project Settings → Environment Variables for Preview and Production.
7. Redeploy after changing environment variables.
8. Test the production homepage and direct links to `/auth`, `/account`, `/maker-dashboard`, and `/product/<uuid>`.
9. Confirm the production deployment points to the latest Git commit.

## 6. Mentor hand-off

- [ ] GitHub repository URL
- [ ] Live application URL
- [ ] README and `docs/DATABASE_SCHEMA.md`
- [ ] Database diagram in `docs/database_schema.mmd`
- [ ] Buyer and maker demo accounts created specifically for evaluation (share credentials privately)
- [ ] Screenshots or a short demo recording of both workflows
- [ ] Explicitly describe checkout as a simulated coursework payment flow, not a live gateway

Do not include `.env`, passwords, database credentials, or service-role/payment secrets in GitHub or in the submission ZIP.
