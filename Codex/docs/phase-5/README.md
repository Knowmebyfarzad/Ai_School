# Phase 5 Authentication, Users, and Access Control

Status: ready to start — implementation not started

## Approved foundation

- server-side opaque sessions stored only as token hashes
- secure `HttpOnly` cookies with production `Secure` and an explicitly selected `SameSite` policy
- Argon2id password hashing with parameters benchmarked on the deployment host
- RBAC through the existing roles, permissions, user-role, and role-permission tables
- security events for authentication activity and audit logs for administrative mutations
- existing request IDs attached to security-sensitive operations

## Implementation order

1. Add Auth and Users modules, DTO validation, password hashing, normalized email handling, and safe public user responses.
2. Implement registration, login, logout, session lookup, rotation, expiration, and revocation.
3. Add authentication guards, permission decorators/guards, initial system roles, and permission seeds.
4. Protect all administration APIs and the Next.js administration route boundary.
5. Implement password change and single-use recovery flows without exposing whether an account exists.
6. Add rate limiting, CSRF controls, secure cookie policy, and security-event recording.
7. Add user/admin session views, device labels, revocation, account blocking/reactivation, and login history.
8. Add API, integration, and browser-level authorization tests, including proof that regular users cannot access administration resources.

## Required acceptance tests

- duplicate/variant email registration cannot create two identities
- password hashes and raw session/recovery tokens never appear in responses or logs
- logout, password changes, account blocking, and manual revocation invalidate the required sessions
- expired, revoked, or unknown sessions are rejected
- CSRF and rate limits protect sensitive cookie-authenticated operations
- every admin endpoint enforces a granular permission
- role changes and account-status changes create an audit record
- security history is visible only within the caller's authorization scope

## Decisions to finalize during implementation

- exact session lifetime and idle timeout
- whether login rotates an existing trusted-device session or always creates a new one
- email delivery provider for verification and recovery messages
- production cookie domain and HTTPS deployment hostname

These decisions change policy or deployment configuration, not the Phase 4 database architecture.
