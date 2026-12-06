# Data Model and ERD

## Entity relationship diagram

```mermaid
erDiagram
    USER ||--o{ SESSION : has
    USER ||--o{ PASSWORD_RECOVERY_TOKEN : requests
    USER ||--o{ USER_ROLE : assigned
    ROLE ||--o{ USER_ROLE : contains
    ROLE ||--o{ ROLE_PERMISSION : grants
    PERMISSION ||--o{ ROLE_PERMISSION : included
    USER ||--o{ SECURITY_EVENT : generates
    LOCALE ||--o{ PACKAGE_TRANSLATION : identifies
    LOCALE ||--o{ COURSE_TRANSLATION : identifies
    LOCALE ||--o{ LESSON_TRANSLATION : identifies

    PACKAGE ||--o{ PACKAGE_TRANSLATION : translated
    PACKAGE ||--o{ PACKAGE_COURSE : contains
    COURSE ||--o{ PACKAGE_COURSE : included_in
    COURSE ||--o{ COURSE_TRANSLATION : translated
    COURSE ||--o{ LESSON : contains
    LESSON ||--o{ LESSON_TRANSLATION : translated
    LESSON ||--o{ LESSON_MEDIA : uses
    MEDIA_ASSET ||--o{ LESSON_MEDIA : attached
    CATEGORY ||--o{ CATEGORY_TRANSLATION : translated
    PACKAGE ||--o{ PACKAGE_CATEGORY : classified
    CATEGORY ||--o{ PACKAGE_CATEGORY : classifies

    USER ||--o{ CART : owns
    CART ||--|{ CART_ITEM : contains
    PACKAGE ||--o{ CART_ITEM : selected

    USER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_ITEM : contains
    PACKAGE ||--o{ ORDER_ITEM : snapshots
    ORDER ||--o{ PAYMENT_ATTEMPT : paid_by
    PAYMENT_ATTEMPT ||--o{ PAYMENT_EVENT : records
    PAYMENT_ATTEMPT ||--o| PAYMENT_TRANSACTION : verifies_as

    USER ||--o{ ENROLLMENT : receives
    PACKAGE ||--o{ ENROLLMENT : grants
    ORDER_ITEM ||--o| ENROLLMENT : originates
    ENROLLMENT ||--o{ SPOTPLAYER_LICENSE : authorizes
    SPOTPLAYER_LICENSE ||--o{ LICENSE_JOB : processed_by
    USER ||--o{ LESSON_PROGRESS : tracks
    LESSON ||--o{ LESSON_PROGRESS : measured_for

    USER ||--o{ AUDIT_LOG : acts
    SYSTEM_SETTING ||--o{ SYSTEM_SETTING_TRANSLATION : localized
```

## Identity and authorization

### `users`

Core fields: `id`, `email_normalized`, `email_display`, `password_hash`, `display_name`, `preferred_locale`, `status`, `email_verified_at`, `created_at`, `updated_at`, `disabled_at`.

Invariants:

- `email_normalized` is unique.
- Password hashes never leave the Auth module.
- `preferred_locale` is nullable and must be an enabled locale when present.
- Status is `ACTIVE`, `BLOCKED`, `PENDING_VERIFICATION`, or `ANONYMIZED`.

### `sessions`

Fields: `id`, `user_id`, `refresh_token_hash` (SHA-256 digest of the current refresh JWT), `refresh_jti`, `device_label`, `ip_hash_or_truncated`, `user_agent_summary`, `created_at`, `last_seen_at`, `expires_at`, `revoked_at`, `revoke_reason`.

Only a SHA-256 digest of the current refresh JWT and its unique `jti` are stored. Refresh rotation replaces both values atomically; presenting a previous refresh token revokes the session as replay. Index active-session lookup by the mapped `token_hash` and `refresh_jti`; index user session lists by `(user_id, revoked_at, expires_at)`.

### `password_recovery_tokens`

Fields: `id`, `user_id`, `token_hash`, `requested_at`, `expires_at`, `used_at`, `invalidated_at`, and a redacted request-context summary. Tokens are random, single-use, short-lived, and stored only as hashes. Creating a replacement token or changing the password invalidates prior active tokens according to the Auth policy.

### RBAC tables

- `roles(id, code, name, is_system, created_at, updated_at)`
- `permissions(id, code, description)`
- `user_roles(user_id, role_id, assigned_by_user_id, assigned_at)`
- `role_permissions(role_id, permission_id)`

Unique constraints cover role codes, permission codes, `(user_id, role_id)`, and `(role_id, permission_id)`.

## Catalog and translations

### `locales`

Fields: `code`, `display_name`, `native_name`, `direction`, `is_enabled`, `is_default`, `sort_order`, and timestamps. `code` is a canonical BCP 47 identifier. Application validation guarantees exactly one enabled default locale. Disabling a locale retains its translations.

### `packages`

Fields: `id`, `slug`, `base_locale`, `status`, `price_toman`, `published_at`, `archived_at`, `created_by_user_id`, `updated_by_user_id`, timestamps.

`price_toman` is a non-negative integer. Package status is `DRAFT`, `PUBLISHED`, `INACTIVE`, or `ARCHIVED`. Slugs are stable identifiers; localized display text is stored separately.

### `package_translations`

Fields: `id`, `package_id`, `locale`, `title`, `summary`, `description`, `seo_title`, `seo_description`, `translation_status`, timestamps.

Unique constraint: `(package_id, locale)`. Similar translation tables exist for courses, lessons, categories, and localized settings/pages. Translation status is `DRAFT`, `REVIEW`, or `PUBLISHED`.

### `courses` and `package_courses`

Courses have their own status, base locale, stable slug, and timestamps. `package_courses` supports explicit ordering and future reuse of a course across packages with unique `(package_id, course_id)` and `(package_id, sort_order)` constraints.

### `lessons`

Fields include `course_id`, `slug`, `base_locale`, `status`, `sort_order`, optional `duration_seconds`, and timestamps. Unique constraints cover `(course_id, slug)` and `(course_id, sort_order)`.

### Categories

`categories` supports an optional `parent_id` for a shallow hierarchy, plus status, slug, base locale, and ordering. `package_categories` is the many-to-many join.

### Media

`media_assets` stores metadata, not public file URLs: `id`, `storage_key`, `original_filename`, `mime_type`, `byte_size`, `checksum_sha256`, `status`, optional processing metadata, and timestamps. `lesson_media` records purpose and display order.

Media status: `UPLOADING`, `READY`, `PROCESSING`, `FAILED`, `ARCHIVED`. Storage keys are server-generated and private.

## Commerce

### `carts` and `cart_items`

A user has at most one active cart. Cart items reference packages and may show current prices, but checkout always recalculates authoritative prices on the server.

### `orders`

Fields: `id`, `order_number`, `user_id`, `status`, `subtotal_toman`, `discount_toman`, `total_toman`, `currency_unit`, `placed_at`, `paid_at`, `expires_at`, timestamps.

Constraints:

- All money columns are integers and non-negative.
- `currency_unit` is fixed to `TOMAN` for the current product.
- `total_toman = subtotal_toman - discount_toman` is enforced in application logic and verified before persistence.
- `order_number` is unique and safe for customer communication; internal IDs remain opaque.

### `order_items`

Order items preserve an immutable commercial snapshot: package ID, package title snapshot, unit price in tomans, quantity, line total, and relevant tax/discount data if later introduced. Package changes never rewrite existing order items.

### `payment_attempts`

Fields: `id`, `order_id`, `provider_code`, `status`, `idempotency_key`, `provider_request_id`, `provider_transaction_id`, `requested_amount_toman`, provider amount/unit when conversion is required, timestamps, failure code, and redacted failure detail.

Unique constraints:

- `(provider_code, provider_request_id)` when present
- `(provider_code, provider_transaction_id)` when present
- `idempotency_key`

### `payment_events` and `payment_transactions`

Events append callback/verification milestones with redacted payload summaries and unique provider event identities. A transaction represents the definitively verified financial result. The application stores unit conversion explicitly if the provider speaks rials while internal money remains tomans.

## Access and playback

### `enrollments`

Fields: `id`, `user_id`, `package_id`, `source_type`, `source_order_item_id`, `status`, `starts_at`, optional `expires_at`, `granted_by_user_id`, `revoke_reason`, timestamps.

For purchases, `source_order_item_id` is unique. This is the principal idempotency guard against duplicate enrollment during payment reconciliation.

### `spotplayer_licenses`

Fields: `id`, `enrollment_id`, `scope_type`, optional scoped entity ID, `provider_license_id`, `status`, `issued_at`, `expires_at`, `revoked_at`, `last_error_code`, timestamps.

No secret license material is exposed through administrative list APIs. User playback endpoints return only the minimum official client data.

### `license_jobs`

Fields: `id`, `license_id`, `operation`, `status`, `attempt_count`, `max_attempts`, `next_attempt_at`, `locked_at`, `locked_by`, `last_error_code`, timestamps.

Unique active-job rules prevent duplicate concurrent issuance for the same license and operation. Workers use short database leases and never hold a transaction during a SpotPlayer HTTP request. The initial issuance work record is created in the same transaction that verifies payment and creates the enrollment, preventing committed access from losing its follow-up work during a process crash.

### `lesson_progress`

Fields: `user_id`, `lesson_id`, `position_seconds`, `completed_at`, `last_viewed_at`, timestamps. Unique constraint: `(user_id, lesson_id)`.

## Operations

### `audit_logs`

Fields: `id`, optional `actor_user_id`, `actor_type`, `action`, `resource_type`, optional `resource_id`, `outcome`, `request_id`, `ip_summary`, redacted `changes_json`, `created_at`.

No update or delete API exists. Retention is an explicit operational job governed by policy.

### `system_settings`

Typed non-secret values use `key`, `value_type`, `value_json`, `is_public`, and timestamps. Secrets are referenced by configuration key and stored outside the database or encrypted with a server-only key; APIs expose only `configured: true/false`.

## SQLite implementation rules

- Enable `PRAGMA foreign_keys = ON` for every connection.
- Use WAL mode and configure `busy_timeout` based on load tests.
- Use one backend writer process and a local persistent volume.
- Use transactions for payment verification plus enrollment creation and other multi-record invariants.
- Never hold database transactions open during external HTTP requests, uploads, or file processing.
- Represent booleans/enums consistently through Prisma mappings.
- Store UTC timestamps and format them at the application boundary.
- Test backup and restore with WAL-aware tooling.

## Initial index plan

| Query | Index |
| --- | --- |
| Login by normalized email | unique `users(email_normalized)` |
| Active refresh-session lookup | unique `sessions(token_hash)` and `sessions(refresh_jti)` |
| Recovery-token lookup | unique `password_recovery_tokens(token_hash)` |
| Expired recovery-token cleanup | `password_recovery_tokens(expires_at, used_at)` |
| Enabled locale ordering | `locales(is_enabled, sort_order)` |
| Published packages by time | `packages(status, published_at)` |
| Package translation lookup | unique `package_translations(package_id, locale)` |
| Lessons in course order | unique `lessons(course_id, sort_order)` |
| User orders | `orders(user_id, created_at)` |
| Admin order status filters | `orders(status, created_at)` |
| Provider reconciliation | unique provider request/transaction indexes |
| Active user enrollments | `enrollments(user_id, status, expires_at)` |
| Package enrollment lookup | `enrollments(package_id, status)` |
| Retryable license jobs | `license_jobs(status, next_attempt_at)` |
| Audit resource history | `audit_logs(resource_type, resource_id, created_at)` |
| Audit actor history | `audit_logs(actor_user_id, created_at)` |

Indexes are confirmed against actual query plans during implementation; unused speculative indexes should not be retained.

## Deletion behavior

- Financial and access relations use `RESTRICT` and state transitions rather than cascaded deletion.
- Translation and join records may cascade only when deleting a never-published, never-referenced draft root through an authorized service.
- User deletion does not cascade into orders, payments, enrollments, or audit logs.
- Media binary deletion requires an archived state, reference check, retention window, and an auditable cleanup job.
