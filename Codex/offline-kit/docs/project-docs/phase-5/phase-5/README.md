# Phase 5 Authentication, Users, and Access Control

Status: complete — authentication, recovery, sessions, RBAC, and administrative controls implemented and tested.

## Delivered

- PBKDF2-HMAC-SHA256 password hashing with 600,000 iterations, unique 32-byte CSPRNG salts, fixed 32-byte derived keys, and constant-time verification.
- Registration with normalized email identities and one-time email-verification tokens stored only as SHA-256 digests.
- Login, logout, short-lived access JWTs, rotated HttpOnly refresh JWT cookies, database session binding, replay detection, revocation, and disabled/unverified-account rejection.
- Double-submit CSRF and origin validation for refresh, secure cookie policy, generic recovery responses, and process-local authentication rate limits.
- Password recovery/reset and authenticated password change, revoking affected sessions and invalidating outstanding recovery tokens.
- Own-session listing/revocation and administrative session/device listing/revocation.
- Database-backed RBAC decorators/guards, seeded system roles and permissions, protected administrative user and catalog routes, status management, role assignment/removal, and security-event history.
- Administrative user APIs for listing, searching, viewing, disabling/reactivating, role assignment, session control, and security history.
- Connected administration workspace at `/[locale]/admin` with administrator login, user status controls, and protected API access. Access tokens remain in memory; refresh credentials stay in HttpOnly cookies.
- Connected user authentication workspace at `/[locale]/auth` with sign-in, registration, verification-token, recovery, and password-reset flows.

## Provider boundary

Verification and recovery tokens are generated, hashed, expired, consumed once, and never returned by HTTP controllers. An SMTP/email delivery adapter is intentionally still a deployment integration; local tests retrieve tokens from the service boundary.

## Configuration and key management

Production injects distinct `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` values of at least 32 characters through the deployment secret store. Development/test processes generate ephemeral secrets when variables are absent, so local tokens are invalidated on restart. The seed command accepts optional `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` values for the first administrator and never stores those credentials in source control.

## Acceptance evidence

- API tests cover PBKDF2, verification, JWT rotation/replay, recovery, password/session revocation, migration integrity, catalog publishing/fallback, and media validation.
- Runtime smoke test: health/readiness endpoints return 200; seeded administrator login succeeds; protected user/catalog routes return 200 with the administrator token and 401 without authentication.
- The development database has all three migrations deployed, SQLite integrity is `ok`, foreign keys are enabled, and WAL mode is active.

## Handoff to Phase 6

Every authenticated endpoint uses `JwtAuthGuard`; administrative endpoints additionally use `PermissionsGuard` with granular permission metadata. Resource ownership, content state transitions, and audit records remain separate policy checks. Phase 6 adds catalog/media operations under the existing `catalog.read`, `catalog.write`, and `catalog.publish` permissions.
