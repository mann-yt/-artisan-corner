# Artisan's Corner

A React + Vite marketplace demo for handmade products, using Supabase for authentication, PostgreSQL data, row-level security and image storage.

## Stack

- React + Vite
- React Router
- Supabase Auth + PostgreSQL + Storage
- Lucide React icons
- Vercel or Netlify static hosting

## Current application features

- Product catalogue with search and category filters
- Published products loaded from Supabase, with a small static preview catalogue
- Product detail pages and review/rating display
- Email/password sign-up and sign-in through Supabase Auth
- Protected account and maker dashboard routes
- Maker product create, edit and delete operations
- Maker image upload to the `product-images` Storage bucket
- Product inventory quantity managed by makers
- Guest cart and wishlist persistence in local storage
- Signed-in wishlist persistence in Supabase
- Demo checkout backed by Supabase RPCs (after applying `supabase/marketplace.sql`)
- Order history for buyers and order/commission overview for makers
- 5% commission calculated per order line in integer paise

## Important demo boundaries

The checkout is a coursework simulation. The `confirm_demo_payment` RPC marks an order paid for demonstration and **does not connect to a payment gateway, collect money, verify a provider webhook, or make vendor payouts**. Do not present it as live payment processing. The small static sample catalogue is preview-only for checkout; orders can be placed for published Supabase product rows.

The application still requires live testing in the owner's Supabase project, including RLS/storage policies, buyer/maker isolation, and the new SQL migration. A successful local page load is not proof of production readiness.

## Prerequisites

- Node.js 22 or newer
- npm
- Supabase project with Auth enabled

## Local setup

1. Copy `.env.example` to `.env`.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to your Supabase project's URL and publishable/anon key.
3. Install dependencies and start Vite:

   ```bash
   npm ci
   npm run dev
   ```

4. Open the local URL printed by Vite.

The existing `src/supabase.js` contains a browser-safe publishable-key fallback for the previously configured project. Prefer `.env` locally and deployment environment variables for future setup. Never use a Supabase `service_role` key in this frontend.

## Supabase setup

The existing core tables used by the app are `products`, `product_reviews`, and `wishlists`. The maker image upload also needs a public `product-images` Storage bucket and storage policies that restrict uploads to the authenticated user's own folder.

For inventory, demo orders, vendor allocations, commission ledger, and verified-purchase review enforcement, open Supabase SQL Editor and run `supabase/marketplace.sql` once. Read the file before running it. It is additive, uses separate `marketplace_*` order tables, and expects the existing core tables/columns described in `docs/DATABASE_SCHEMA.md`.

Do not run SQL against a shared/production database without reviewing the statements and confirming the RLS policies in your own project.

## Commands

```bash
npm run dev       # local development
npm run build     # production build
npm run preview   # preview the production build
npm run lint      # ESLint
npm test          # focused commission arithmetic test
```

## Deployment

See `DEPLOYMENT_CHECKLIST.md`. `vercel.json` and `netlify.toml` include single-page-app rewrites so direct navigation to `/auth`, `/account`, and `/product/:id` resolves to the React app. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the hosting dashboard, then redeploy.

## Submission links

- GitHub: https://github.com/mann-yt/-artisan-corner
- Previous Vercel deployment: https://artisan-corner-6luebvdkn-mann-yt.vercel.app

Confirm the latest commit and deployed build before submitting these links to the mentor.
