# Known limitations before production use

This is a coursework build and demo deployment, not a production marketplace yet.

1. **Payment:** `confirm_demo_payment` is a simulated in-app callback. No live gateway, signed webhook verification, refunds, chargebacks or real payouts are integrated.
2. **Fulfilment:** Maker dashboard lists paid vendor orders and commission amounts, but full processing/shipping/delivery status transitions and shipping-label integration are not implemented.
3. **Tax and shipping:** Totals currently use product line subtotals only. Tax, delivery fees, discounts and statutory compliance are not calculated.
4. **Inventory expiry:** Stock is reserved at order creation and released if demo confirmation fails and the app cancels the order. There is no scheduled expiry worker for abandoned pending orders.
5. **Messaging/email:** No transactional email, order notifications or customer-service messaging is configured.
6. **Production operations:** No automated backups, monitoring, rate limiting for public forms, image orphan cleanup, or formal admin/vendor approval console is included.
7. **Verification:** The source parser checks and commission unit tests pass in this environment, but a fresh dependency install, Vite production build, live SQL migration, end-to-end Supabase RLS/storage test, and deployed smoke test still need to run on the connected developer accounts.

Use the exact demo scope when presenting the project. Do not claim real payment collection, payouts or full logistics functionality.
