# Phase 8 — User Dashboard and Learning Experience (Backend)

Status: **backend complete; UI intentionally deferred** (10 December 2026)

Phase 8 is implemented as an authenticated API layer. The existing database already contained the required `Enrollment`, `Order`, and `LessonProgress` tables, so no migration was needed.

## User APIs

All routes below are under `/api/v1` and require a valid Bearer access token unless noted otherwise.

| Route | Purpose |
| --- | --- |
| `PATCH /auth/me` | Edit display name and preferred enabled language. |
| `GET /me/dashboard` | Account summary, recent orders, access counts, continue-learning item, and notification capability status. |
| `GET /me/orders` | Paginated own orders with redacted payment status and package snapshots. |
| `GET /me/enrollments` | Own purchased/granted access rights with localized package/course/lesson summaries. |
| `GET /me/learning/packages/:packageId` | Enrollment-gated package learning view. |
| `GET /me/learning/lessons/:lessonId` | Enrollment-gated lesson view with safe media metadata and progress. |
| `GET /me/learning/lessons/:lessonId/progress` | Read the current lesson state. |
| `PUT /me/learning/lessons/:lessonId/progress` | Save position and optionally complete/uncomplete a lesson. |
| `POST /me/learning/lessons/:lessonId/playback` | Authorize playback and return the Phase 10 player boundary. |

The locale query parameter is optional. The API uses the user's preferred enabled locale, then the configured default locale, and reports when fallback was used.

## Access and security behavior

- Content is available only when an enrollment is active, started, and not expired/revoked.
- Package, course, and lesson content must also be published; archived packages are denied.
- Unauthorized and unavailable resources return the same not-found response to avoid leaking catalog/access information.
- Progress writes are scoped to the authenticated user and reject positions beyond a known lesson duration.
- Playback responses never expose media `storageKey`, filesystem paths, or original storage details.
- Admin access grants and revocations require the existing `users.status.manage` permission and write an audit record.
- User order responses expose only redacted payment fields; provider payloads and secrets are never returned.

## Administration APIs

- `GET /api/v1/admin/users/:userId/learning` — view authorized access and recorded progress (`users.read`).
- `POST /api/v1/admin/users/:userId/enrollments` — grant an audited manual enrollment (`users.status.manage`).
- `PATCH /api/v1/admin/enrollments/:id/status` — revoke/reactivate an enrollment with an audited reason (`users.status.manage`).

## Deliberate boundaries

- Checkout, payment verification, and automatic post-payment enrollment remain Phase 9 responsibilities.
- SpotPlayer license issuance and a playable provider token remain Phase 10 responsibilities. The playback endpoint is the stable authorization contract and reports `integration: "PHASE_10"` until that integration exists.
- A notification table and delivery mechanism are not present in the current schema; the dashboard reports notification capability as unavailable instead of inventing records. This can be added with the selected Phase 11 notification scope.
- UI/dashboard pages were intentionally not changed per the current project direction.

## Verification

- `npm run typecheck -w @ai-school/api` passed.
- API test suite passed: **18 tests, 0 failures** (including enrollment gating, localization, progress limits, playback boundary, and audited admin corrections).
- Prisma migration status remains unchanged; no schema migration was required.
