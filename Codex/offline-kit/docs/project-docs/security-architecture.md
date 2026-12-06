# Security Architecture Gate

This document is the cross-phase security contract for AI School. It follows the OWASP Top 10:2025 release, the current OWASP Top 10 project guidance, and the repository's threat boundaries.

## Control map

| OWASP Top 10:2025 | AI School control | Delivery rule |
| --- | --- | --- |
| A01 Broken Access Control | JWT authentication, database-backed session revocation, RBAC permission/role guards, resource-policy checks | Backend authorization is default deny; UI route hiding is never sufficient. |
| A02 Security Misconfiguration | Strict production secret requirements, secure cookies, proxy/origin configuration, safe error envelopes, SQLite runtime checks, trusted-proxy header normalization | New configuration has a safe validation path and no production secret fallback. |
| A03 Software Supply Chain Failures | Pinned lockfiles, offline cache, dependency review, no unnecessary crypto package | Dependency changes update package manifests, lockfiles, offline manifests, and checksums. |
| A04 Cryptographic Failures | PBKDF2-HMAC-SHA256 with 600,000 iterations and unique CSPRNG salts, HS256 with separate secrets for JWT classes, TLS at the edge | Raw SHA-256 is reserved for integrity/token digests, never password storage. |
| A05 Injection | DTO validation, Prisma parameterization, bounded input, no unreviewed dynamic SQL | New raw SQL must be parameterized and security-reviewed. |
| A06 Insecure Design | Threat modelling, state-machine checks, idempotency, short transactions, explicit trust boundaries | Sensitive workflows document attacker, asset, control, and failure behavior. |
| A07 Authentication Failures | Expiring/rotating JWTs, refresh replay revocation, CSRF, secure cookies, generic login errors, rate limits, security events | Password/session changes revoke affected sessions and never log secrets. |
| A08 Software or Data Integrity Failures | SHA-256 media verification, signed JWT validation, migration review, immutable audit records | External callbacks are untrusted until independently verified. |
| A09 Security Logging & Alerting Failures | Correlated security events, audit records, redacted metadata, replay/failure events | Authentication and sensitive admin failures are recorded without tokens or credentials. |
| A10 Mishandling of Exceptional Conditions | Safe exception mapping, bounded verification, transactional rotation, fail-closed guards | Unexpected errors do not disclose stack traces or grant access. |

## Phase gate

Each remaining phase must update its threat model and security acceptance tests before implementation is considered complete. Reviewers must check changed entry points, authorization enforcement points, secrets, dependency changes, integrity boundaries, logging, and failure paths. The implementation baseline is tested with the API typecheck/build/test scripts and offline installation resources.

Reference: [OWASP Top 10:2025](https://top10.owasp.org/2025/0x00_2025-Introduction/) and [OWASP Top Ten project](https://owasp.org/projects/top-ten/).
