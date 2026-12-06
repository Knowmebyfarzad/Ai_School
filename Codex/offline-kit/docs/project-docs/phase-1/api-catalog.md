# Initial REST API Catalog

All routes are relative to `/api/v1`. This is a boundary catalog, not a promise that every endpoint is implemented in the same phase.

## Conventions

- Browser authentication uses secure cookies; state-changing calls require CSRF protection as determined by deployment configuration.
- Administration endpoints require explicit backend permissions.
- Client-supplied prices, roles, payment outcomes, enrollment status, and license status are never trusted.
- Mutations return the canonical updated resource or an accepted operation record.
- Bulk exports are authorized, audited, bounded, and protected against spreadsheet formula injection.

## Authentication and account

| Method | Route | Purpose | Access |
| --- | --- | --- | --- |
| POST | `/auth/register` | Register account | Public, rate-limited |
| POST | `/auth/login` | Issue short-lived access JWT and rotated refresh JWT cookie | Public, rate-limited |
| POST | `/auth/refresh` | Validate and rotate refresh JWT; issue a new access JWT | Refresh cookie + CSRF header |
| POST | `/auth/logout` | Revoke current JWT session and clear refresh cookie | User bearer token |
| POST | `/auth/password/forgot` | Start recovery without account enumeration | Public, rate-limited |
| POST | `/auth/password/reset` | Complete recovery | Recovery token |
| POST | `/auth/password/change` | Change authenticated password and rotate sessions | User |
| GET | `/me` | Current profile and effective capabilities | User |
| PATCH | `/me` | Update allowed profile fields and locale | User |
| GET | `/me/sessions` | List active sessions/devices | User |
| DELETE | `/me/sessions/:sessionId` | Revoke a session | User |

## Public catalog

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/catalog/packages` | Published package list with locale, search, category, and cursor filters |
| GET | `/catalog/packages/:slug` | Published package detail and included courses |
| GET | `/catalog/categories` | Published category tree/list |
| GET | `/locales` | Enabled locales, default locale, direction, and labels |
| GET | `/public/settings` | Allowlisted public configuration only |

Catalog responses include `requestedLocale`, `resolvedLocale`, and `usedFallback` where translated content is returned.

## Cart and checkout

| Method | Route | Purpose | Access |
| --- | --- | --- | --- |
| GET | `/cart` | Get current cart | User |
| PUT | `/cart/items/:packageId` | Add/update package selection | User |
| DELETE | `/cart/items/:packageId` | Remove item | User |
| POST | `/checkout` | Validate cart and create frozen order | User, idempotent |
| GET | `/orders` | List own orders | User |
| GET | `/orders/:orderId` | View own order | Owner or permitted admin |
| POST | `/orders/:orderId/payment-attempts` | Request provider payment | Owner, idempotent |
| GET | `/orders/:orderId/payment-status` | Read reconciled status | Owner or permitted admin |

## Payment provider ingress

| Method | Route | Purpose | Access |
| --- | --- | --- | --- |
| GET/POST | `/payments/providers/:provider/callback` | Record provider callback and start verification | Provider/browser flow, validated and idempotent |
| POST | `/payments/providers/:provider/webhook` | Record signed provider event if supported | Provider, signature-validated |

The final HTTP method and fields are determined solely from the selected provider's official documentation. No generic callback contract should be mistaken for a provider implementation.

Authentication responses never include the refresh token. Protected API calls send `Authorization: Bearer <accessToken>`. The refresh endpoint requires the `HttpOnly` refresh cookie plus the matching non-HttpOnly CSRF cookie/header pair; refresh-token reuse revokes the entire session.

## User learning

| Method | Route | Purpose | Access |
| --- | --- | --- | --- |
| GET | `/me/enrollments` | List own package access | User |
| GET | `/me/enrollments/:enrollmentId` | Enrollment and learning outline | Owner |
| GET | `/learn/lessons/:lessonId` | Authorized lesson data | Active enrollment |
| POST | `/learn/lessons/:lessonId/playback` | Resolve official playback/license data | Active enrollment, rate-limited |
| PUT | `/learn/lessons/:lessonId/progress` | Upsert bounded progress | Active enrollment |

## Administration: users and authorization

| Method | Route | Permission |
| --- | --- | --- |
| GET | `/admin/users` | `users.read` |
| GET | `/admin/users/:userId` | `users.read` |
| PATCH | `/admin/users/:userId/status` | `users.status.manage` |
| GET | `/admin/users/:userId/sessions` | `sessions.read` |
| DELETE | `/admin/users/:userId/sessions/:sessionId` | `sessions.revoke` |
| GET/POST/PATCH | `/admin/roles...` | `roles.read` / `roles.manage` |
| PUT | `/admin/users/:userId/roles` | `roles.assign` |

Role assignment cannot grant permissions the acting administrator is forbidden to delegate. Super-admin self-lockout and removal of the final super administrator are rejected.

## Administration: catalog and media

| Resource routes | Permissions |
| --- | --- |
| `/admin/packages` | `catalog.read`, `catalog.write`, `catalog.publish`, `catalog.archive` |
| `/admin/courses` | Same catalog permission family |
| `/admin/lessons` | Same catalog permission family |
| `/admin/categories` | Same catalog permission family |
| `/admin/*/:id/translations` | `translations.read`, `translations.write`, `translations.publish` |
| `/admin/media` and upload lifecycle routes | `media.read`, `media.upload`, `media.archive` |

Publication endpoints are explicit commands such as `POST /admin/packages/:id/publish`; generic patches cannot bypass publication validation.

## Administration: commerce and access

| Method/route family | Permission | Rule |
| --- | --- | --- |
| GET `/admin/orders...` | `orders.read` | Read-only financial truth |
| GET `/admin/payments...` | `payments.read` | Redacted provider data |
| POST `/admin/payments/:id/reconcile` | `payments.reconcile` | Re-runs official verification; cannot force success |
| GET `/admin/reports/sales` | `reports.sales.read` | Audited filters |
| POST `/admin/reports/sales/export` | `reports.sales.export` | Audited and rate-limited |
| GET `/admin/enrollments...` | `enrollments.read` | Access inspection |
| POST `/admin/enrollments/:id/revoke` | `enrollments.revoke` | Reason required and audited |
| POST `/admin/enrollments/:id/restore` | `enrollments.grant` | Reason required and audited |
| POST `/admin/users/:id/enrollments` | `enrollments.grant` | Source and reason required |

No administration endpoint directly writes an order to `PAID` or a payment to `VERIFIED`.

## Administration: SpotPlayer and operations

| Method/route family | Permission |
| --- | --- |
| GET `/admin/licenses...` | `licenses.read` |
| POST `/admin/licenses/:id/retry` | `licenses.retry` |
| POST `/admin/licenses/:id/revoke` | `licenses.revoke` |
| POST `/admin/licenses/:id/renew` | `licenses.renew` and provider support |
| GET/PATCH `/admin/settings...` | `settings.read` / `settings.manage` |
| GET `/admin/audit-logs` | `audit.read` |
| GET `/admin/health` | `operations.health.read` |

Settings responses represent secret fields as configuration state only. Sending an empty or masked value never overwrites an existing secret accidentally.

## Standard error envelope

```json
{
  "error": {
    "code": "ORDER_NOT_PAYABLE",
    "message": "This order cannot start a payment attempt.",
    "fieldErrors": [],
    "requestId": "opaque-correlation-id"
  }
}
```

Messages are safe for the client. Internal stack traces and provider payloads remain in redacted server logs.
