# Phase 4 Backend Core and Database

Status: in progress — database foundation implemented

## Implemented

- Prisma 7 with the maintained `better-sqlite3` adapter and SQLite as the only datasource
- executable initial migration covering the approved Phase 1 entities and relations
- UUID identifiers, foreign keys, referential actions, unique constraints, and query indexes
- SQLite triggers for integer-toman and quantity invariants
- partial unique indexes for the enabled default locale, active carts, and active license jobs
- NestJS global database module and single Prisma client lifecycle
- startup enforcement and verification of foreign keys, WAL mode, and busy timeout
- readiness check that verifies the database and SQLite safeguards
- consistent JSON success/error envelopes with request correlation IDs
- append-only audit recording service foundation
- repeatable English/Persian locale seed
- online SQLite backup and explicitly offline restore tools with integrity checks and safety copy
- separate migration container and production-only API runtime dependencies
- migration-level tests for schema presence, foreign keys, money constraints, and default-locale uniqueness

## Database location

- Local development: `data/ai-school.db` at the repository root
- Docker: `/app/data/ai-school.db` in the `sqlite_data` persistent volume
- Database files, WAL files, and backup output are intentionally excluded from Git

## Remaining before Phase 4 completion

- [ ] Validate the complete Docker image and migration command together.
- [x] Perform and document a backup/restore drill against a disposable database.
- [ ] Add transaction-focused integration tests for foundational service patterns.
- [ ] Review the generated migration and schema against the Phase 1 review one final time.
- [ ] Run the full workspace build, tests, runtime readiness check, and production dependency audit.

Feature-specific authentication, catalog, commerce, enrollment, and SpotPlayer services remain in their roadmap phases. Phase 4 establishes their shared persistence and API foundation without implementing those workflows early.
