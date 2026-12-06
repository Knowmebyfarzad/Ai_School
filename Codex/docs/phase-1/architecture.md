# Requirements and System Architecture

## Product scope

The product is a custom online store for educational packages. Visitors browse localized package information, customers purchase packages through an Iranian payment gateway, enrolled users access courses and lessons, and authorized administrators manage the corresponding business areas.

The core content hierarchy is:

```text
Package -> Course -> Lesson -> Media
```

A package is the commercial unit. An enrollment is the authoritative access grant to a purchased package. Course and lesson access is derived from that enrollment and content publication status.

### Included in the first architectural boundary

- Public multilingual storefront
- Registration, authentication, sessions, and password recovery
- User dashboard and account settings
- Package, course, lesson, category, translation, and media management
- Cart, checkout, orders, payment attempts, verification, and enrollment creation
- SpotPlayer license lifecycle and protected playback integration
- Learning progress
- Administration, reporting, audit logs, backups, monitoring, and operational settings

### Deferred or optional

Coupons, referrals, wishlists, reviews, Q&A, quizzes, notes, certificates, tickets, advanced analytics, and other Phase 11 items require separate prioritization. The architecture reserves module boundaries for them but does not make them dependencies of the first release.

## Actors

| Actor | Goal | Trust level |
| --- | --- | --- |
| Visitor | Browse localized content and begin registration or checkout | Unauthenticated |
| Customer | Manage an account, purchase packages, and inspect orders | Authenticated |
| Learner | Access enrolled content and save progress | Authenticated with enrollment |
| Content editor | Maintain catalog content and translations | Restricted administrator |
| Support agent | Inspect users, orders, and access; perform approved corrections | Restricted administrator |
| Finance operator | Inspect payments, transactions, and sales exports | Restricted administrator |
| Administrator | Manage operational areas allowed by assigned permissions | Privileged |
| Super administrator | Assign roles and handle the most sensitive operational controls | Highest privilege, tightly limited |
| Payment provider | Accept payment and expose callback/verification operations | External system, untrusted until verified |
| SpotPlayer | Publish/protect media and issue or revoke licenses | External system |

## Architecture style

The system is a modular monolith deployed with Docker Compose:

```mermaid
flowchart LR
    Browser["Browser"] --> Nginx["Nginx and TLS"]
    Nginx --> Web["Next.js application"]
    Nginx --> API["NestJS REST API v1"]
    Web --> API
    API --> DB[("SQLite on local persistent volume")]
    API --> Files[("Private media and backup volumes")]
    API --> Pay["Iranian payment provider"]
    API --> Spot["SpotPlayer official API"]
```

The backend is the only component allowed to access the database file, private media files, payment credentials, or SpotPlayer credentials. SQLite runs on a local persistent VPS volume, never a network filesystem. Only one backend writer instance may operate on the database file.

Redis is not an initial dependency. A durable database-backed job table supports retryable license work initially. Redis may be introduced only after a measured queue, concurrency, or caching need is documented.

## Application route areas

| Area | Example prefix | Audience |
| --- | --- | --- |
| Public storefront | `/{locale}` | Everyone |
| Authentication | `/{locale}/auth` | Visitors and users |
| User dashboard | `/{locale}/account` | Authenticated users |
| Learning | `/{locale}/learn` | Enrolled users |
| Administration | `/{locale}/admin` | Permission-bearing administrators |
| API | `/api/v1` | Web application and approved integrations |

Locale prefixes are not used on API routes. Locale is explicit in content queries or inferred from authenticated preferences only when the endpoint contract says so.

## Backend module boundaries

| Module | Owns | Does not own |
| --- | --- | --- |
| Users | Profiles, locale preference, account state | Credentials and sessions |
| Auth | Credentials, sessions, recovery, security events | Business authorization policy |
| Authorization | Roles, permissions, policy evaluation | User profile lifecycle |
| Catalog | Packages, courses, lessons, categories, ordering, publication | Media binaries and purchases |
| Translations | Localized catalog/content records and fallback resolution | UI message files |
| Media | Media metadata, private storage references, upload/processing state | SpotPlayer licenses |
| Cart | Current cart and cart items | Final order pricing records |
| Orders | Orders, immutable order-item snapshots, totals, order state | Provider verification logic |
| Payments | Provider abstraction, attempts, callbacks, verification, transactions | Enrollment and license state |
| Enrollments | Authoritative package access rights | Payment verification |
| SpotPlayer | License requests, retries, provider references, revocation | Payment or enrollment truth |
| Learning | Lesson progress and completion | Enrollment issuance |
| Settings | Typed public settings and encrypted/server configuration references | Raw secret exposure |
| Audit | Append-only administrative and sensitive-event history | General application logs |
| Reports | Read models and exports | Mutation of source records |
| Health | Liveness, readiness, dependency status | Business reporting |

Modules communicate through application services and explicit domain events inside the process. Controllers do not directly access another module's repositories.

## Core workflows

### Browse localized catalog

1. Resolve locale using the documented priority policy.
2. Load only published and active catalog records.
3. Resolve the requested translation, then the configured fallback.
4. Return the resolved locale and whether fallback content was used.
5. Render canonical and `hreflang` metadata for available translations.

### Registration and login

1. Validate input independently on client and server.
2. Normalize the login identifier and enforce uniqueness.
3. Hash passwords using PBKDF2-HMAC-SHA256 with 600,000 iterations, unique cryptographically secure salts, and constant-time verification; reject records from retired password algorithms rather than silently maintaining a second password algorithm.
4. Issue a short-lived HS256 access JWT in the response and a rotated refresh JWT in an HttpOnly, Secure, SameSite cookie.
5. Validate issuer, audience, type, signature, time claims, session state, and current user status on every request; revoke the database-backed refresh session on logout or replay.
6. Record important security events without storing passwords or tokens.

### Purchase and access issuance

```mermaid
sequenceDiagram
    participant U as User
    participant O as Orders
    participant P as Payments
    participant G as Provider
    participant E as Enrollments
    participant S as SpotPlayer
    U->>O: Checkout cart
    O->>O: Freeze item and price snapshots
    O->>P: Create payment attempt
    P->>G: Request payment
    G-->>U: Hosted payment page
    G-->>P: Callback with provider reference
    P->>G: Server-to-server verify
    G-->>P: Definitive verification result
    P->>O: Mark order paid atomically
    O->>E: Create enrollment idempotently
    E->>S: Queue license issuance
    S-->>E: Issued or retryable failure
```

The callback is a signal, not proof of payment. Only server-to-server verification can produce `VERIFIED`. The payment update, order transition to `PAID`, enrollment creation, and durable license-work record occur in one database transaction. License issuance calls SpotPlayer only after that transaction commits and cannot change the payment outcome. A recovery worker can safely discover committed but unfinished work after a restart.

### Learning access

1. Authenticate the user.
2. Verify an active enrollment for the package containing the lesson.
3. Verify that package, course, and lesson are accessible under publication policy.
4. Resolve or issue the required SpotPlayer license.
5. Return only the playback data allowed by the official SpotPlayer integration.
6. Record progress independently of media-provider availability.

## State models

### Order

| State | Meaning | Permitted next states |
| --- | --- | --- |
| `DRAFT` | Mutable checkout representation | `PENDING_PAYMENT`, `CANCELLED`, `EXPIRED` |
| `PENDING_PAYMENT` | Price snapshot frozen; payment may be attempted | `PAID`, `CANCELLED`, `EXPIRED` |
| `PAID` | A payment was definitively verified | `REFUNDED` if supported and recorded |
| `CANCELLED` | User or system cancelled before payment | Terminal |
| `EXPIRED` | Checkout/payment window expired | Terminal |
| `REFUNDED` | Verified payment later refunded through an auditable process | Terminal |

Administrators cannot directly set `PAID`. That transition is owned exclusively by payment verification.

A refund changes financial state but does not implicitly erase enrollment history. Whether access remains active, expires, or is revoked is a separate product policy and an explicit, audited enrollment transition.

### Payment attempt

| State | Meaning | Permitted next states |
| --- | --- | --- |
| `CREATED` | Local attempt created | `REQUESTED`, `FAILED` |
| `REQUESTED` | Provider request accepted | `REDIRECTED`, `FAILED` |
| `REDIRECTED` | User was sent to provider | `CALLBACK_RECEIVED`, `CANCELLED`, `EXPIRED` |
| `CALLBACK_RECEIVED` | Untrusted callback recorded | `VERIFYING` |
| `VERIFYING` | Backend verification in progress | `VERIFIED`, `FAILED`, `PENDING_REVIEW` |
| `VERIFIED` | Provider definitively confirmed payment | Terminal |
| `FAILED` | Request or verification failed | Terminal; a new attempt may be created |
| `CANCELLED` | User/provider cancelled | Terminal |
| `EXPIRED` | Provider/payment window expired | Terminal |
| `PENDING_REVIEW` | Ambiguous result requiring safe reconciliation | `VERIFYING`, `VERIFIED`, `FAILED` |

Every callback and verification is idempotent on provider identity and transaction reference. Raw responses are redacted before durable storage.

### Enrollment

| State | Meaning | Permitted next states |
| --- | --- | --- |
| `ACTIVE` | Access is currently valid | `EXPIRED`, `REVOKED` |
| `EXPIRED` | Time-limited access ended | `ACTIVE` through an audited renewal |
| `REVOKED` | Access was removed by an authorized, audited action | `ACTIVE` through an audited restoration |

An enrollment has a unique grant source so reprocessing a payment cannot duplicate access.

### License issuance

| State | Meaning | Permitted next states |
| --- | --- | --- |
| `NOT_REQUESTED` | Enrollment exists; no request queued | `QUEUED` |
| `QUEUED` | Durable job is ready | `PROCESSING` |
| `PROCESSING` | Provider call is in progress | `ISSUED`, `RETRYABLE_FAILURE`, `PERMANENT_FAILURE` |
| `ISSUED` | Active provider license recorded | `REVOKED`, `QUEUED` for supported renewal |
| `RETRYABLE_FAILURE` | Temporary failure with retry schedule | `QUEUED`, `PERMANENT_FAILURE` |
| `PERMANENT_FAILURE` | Manual investigation is required | `QUEUED` after authorized correction |
| `REVOKED` | Provider access revoked | `QUEUED` if restoration is authorized |

## API conventions

- Base path: `/api/v1`
- JSON uses `camelCase`; database columns use `snake_case`.
- Resource IDs are opaque UUIDs and are never sequential public identifiers.
- Timestamps are ISO 8601 UTC strings; database timestamps are stored in UTC.
- Money fields include the unit, such as `priceToman` and `amountToman`.
- List endpoints use cursor pagination where records can grow indefinitely; bounded administration tables may use page/limit when total counts are required.
- Mutating requests use schema validation, authorization policy checks, and audit hooks where applicable.
- Payment callbacks, payment request creation, enrollment grants, and license commands require idempotency keys or equivalent unique provider references.
- Errors return a stable machine code, a safe human message, field errors where relevant, and a request correlation ID.
- Breaking changes require `/api/v2`; additive fields remain in v1.

## Security baseline

- Passwords: PBKDF2-HMAC-SHA256 with 600,000 iterations, 32-byte CSPRNG salts, and 32-byte derived keys; never logged or reversibly encrypted.
- Tokens: HS256 access and refresh JWTs use separate environment-managed secrets, short access expiry, issuer/audience/type validation, refresh rotation, replay detection, database-backed revocation, and no refresh token in JSON responses.
- Browser token transport: the access JWT is held by the client runtime and sent as a Bearer token; the refresh JWT is an HttpOnly cookie protected by a SameSite policy and a double-submit CSRF token.
- CSRF: origin validation plus CSRF tokens for state-changing cookie-authenticated requests where SameSite alone is insufficient.
- XSS: React escaping, sanitized rich text if introduced, strict Content Security Policy, and no secret-bearing browser storage.
- SQL injection: Prisma parameterization; no unreviewed raw SQL.
- Rate limits: login, password recovery, callbacks, uploads, exports, and other abuse-sensitive endpoints.
- Uploads: allowlisted types, signature inspection, size limits, randomized private storage names, and no direct execution.
- Secrets: environment/secret files readable only by the backend process; never returned by settings APIs or audit metadata.
- Logs: structured and correlated; redact cookies, authorization headers, tokens, credentials, full provider payloads, and sensitive personal data.
- Authorization: default deny; check permissions in backend guards/policies regardless of UI visibility.
- Backups: SQLite-consistent backup procedure, encrypted off-host copy where available, retention policy, and regular restore tests.
- Recovery tokens: random single-use values, stored only as hashes, short-lived, rate-limited, and invalidated after use or password change.
- Integrity: SHA-256 digests are used for refresh-token lookup digests and media checksum verification; SHA-256 is not used as a password hash.

## OWASP Top 10:2025 implementation gate

The current security baseline follows the OWASP Top 10:2025 categories: default-deny backend authorization and RBAC, production secret/configuration validation, pinned/offline-verified dependencies, PBKDF2-HMAC-SHA256 and HS256 key separation, Prisma parameterization, explicit CSRF and token validation, threat-modelled workflows, migration and checksum verification, structured security events, and safe exception handling. Every later phase must map new trust boundaries and sensitive operations to this gate before release.

## Audit policy

Audit events are append-only and include actor, action, resource type and ID, timestamp, request correlation ID, outcome, and a redacted before/after summary when safe. They cover:

- Role and permission changes
- User blocking/reactivation and session revocation
- Catalog publication, archive, and controlled deletion
- Enrollment grant, revocation, restoration, and expiration correction
- Order/payment corrective actions and reconciliation
- License retry, revocation, and renewal
- Settings changes and exports of sensitive reports

Audit logs must not contain secrets, full credentials, session tokens, payment-card information, or unrestricted provider payloads.

## Retention and deletion

| Record | Normal action | Hard deletion |
| --- | --- | --- |
| User | Disable/anonymize according to legal policy | Only through an approved privacy process that preserves financial integrity |
| Catalog content | Archive | Allowed only when never referenced and authorized |
| Media metadata | Archive, then controlled storage cleanup | Only after reference checks and retention window |
| Cart | Expire and purge after configured period | Allowed |
| Orders/order items | Retain | Prohibited through normal APIs |
| Payments/transactions | Retain | Prohibited through normal APIs |
| Enrollments | Revoke/expire | Prohibited through normal APIs |
| License records | Retain status history | Prohibited through normal APIs |
| Learning progress | Retain or anonymize with user policy | Controlled |
| Audit logs | Retain for configured security/business period | Only by retention job with recorded policy |
| Sessions/recovery tokens | Revoke, expire, purge | Allowed after expiration/retention window |

Exact durations remain configuration and legal-policy decisions; implementation must not silently invent them.

## Operational constraints

- Enable SQLite foreign keys on every connection.
- Use WAL mode and a measured busy timeout.
- Keep transactions short; never perform external HTTP calls inside a database transaction.
- Back up using a SQLite-safe mechanism, not a naive copy during writes.
- Run migrations as a controlled deployment step before starting the application.
- Health checks distinguish process liveness from database/external-service readiness.
- External failures use bounded retries with exponential backoff and jitter; permanent errors require operator review.
- Durable work records use leases and retry timestamps so a process crash cannot lose payment follow-up or create concurrent duplicate provider calls.

## Administration ownership by phase

| Phase | Administration capability |
| --- | --- |
| 1 | Roles, permissions, boundaries, and audit policy |
| 2 | Shared admin navigation, tables, forms, and states |
| 3 | Protected route shell and layout |
| 4 | Foundational APIs, audit plumbing, and public settings |
| 5 | Administrator authentication, RBAC, users, and sessions |
| 6 | Catalog, translations, categories, and media |
| 7 | Public pages, languages, and storefront configuration |
| 8 | User access and learning-progress inspection |
| 9 | Orders, payment reconciliation, reports, and exports |
| 10 | License status, retry, revocation, and renewal |
| 11 | Administration for each selected optional feature |
| 12 | Permission, audit, export, and failure-path verification |
| 13 | Production operator setup and safe operational settings |
