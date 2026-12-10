# Phase 9 — Shopping Cart, Orders, and Payments (Backend)

Status: **backend commerce flow complete; production gateway selection remains required** (10 December 2026)

The existing cart/order/payment schema was sufficient, so no Prisma migration was added. All prices remain integer tomans; no floating-point money calculations are used.

## User APIs

All routes are under `/api/v1` and user routes require a Bearer access token.

| Route | Purpose |
| --- | --- |
| `GET /me/cart` | Read the active cart and integer toman totals. |
| `POST /me/cart/items` | Add a published Package; digital Packages are quantity-one. |
| `DELETE /me/cart/items/:packageId` | Remove a Package from the active cart. |
| `DELETE /me/cart` | Empty the active cart. |
| `POST /me/checkout` | Create an immutable order snapshot and an idempotent payment attempt. |
| `GET /me/orders/:id` | Read only the authenticated user's order. |
| `POST /payments/:providerCode/callback` | Process a provider callback. |
| `GET /payments/:providerCode/callback` | Process gateway providers that return by query string. |

## Payment boundary

`PaymentProvider` defines payment creation and verification. The included `offline` provider is signed with an HMAC secret and is usable in development/test only. Its redirect URL is deterministic and allows the complete callback/enrollment flow to be tested without a network gateway.

The callback processor:

- verifies provider code, request ID, callback signature, amount, and `TOMAN` currency;
- records a redacted `PaymentEvent` for each callback;
- handles verified, failed, cancelled, and pending states;
- uses the payment-attempt idempotency key and provider event ID to make retries safe;
- creates exactly one `PaymentTransaction` and one `Enrollment` per paid `OrderItem`;
- never marks an order paid before server-side verification;
- leaves payment failure/cancellation separate from educational access.

Repeated checkout requests with the same idempotency key replay the existing payment attempt rather than creating a second order. Repeated callbacks return the already-processed result and do not duplicate transactions or enrollments.

## Administration APIs

- `GET /api/v1/admin/orders` — paginated order listing/search/filter (`orders.read`).
- `GET /api/v1/admin/orders/:id` — order, payment, transaction, and enrollment detail (`orders.read`).
- `GET /api/v1/admin/reports/sales` — paid-order totals (`orders.read`).
- `GET /api/v1/admin/reports/sales.csv` — CSV export (`orders.read`).
- `GET /api/v1/admin/payments/provider` — non-secret provider readiness status (`payments.read`).

No admin endpoint can silently alter payment status. Corrective actions must be added with provider evidence and an audit record.

## Production limitation

An actual Iranian payment provider has not yet been selected. Set `PAYMENT_PROVIDER_CODE` and implement its official API adapter before production. The offline provider deliberately throws in production, so the system cannot accidentally present a test gateway as a live payment integration. Production also requires `PAYMENT_SIGNING_SECRET` (at least 32 characters) and `PAYMENT_CALLBACK_BASE_URL`.

## Verification

- API tests passed: **21 tests, 0 failures**, including cart totals, idempotent checkout, signed callbacks, invalid callback rejection, failed-payment handling, and enrollment creation.
- API and web typechecks passed.
- Production build passed.
- Database migration status remains up to date.
