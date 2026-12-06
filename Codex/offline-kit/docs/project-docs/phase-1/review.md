# Phase 1 Formal Review

Review date: 2026-12-02

Decision: approved with documented open product decisions

## Roadmap traceability

| Roadmap requirement | Evidence | Result |
| --- | --- | --- |
| Identify actors and access levels | `architecture.md` actors; `access-control.md` roles | Complete |
| Define browse, registration, purchase, access, and learning flows | `architecture.md` core workflows | Complete |
| Define NestJS modules and API versioning | `architecture.md` module boundaries; `api-catalog.md` | Complete |
| Design Prisma/SQLite entities and relationships | `data-model.md` ERD, entities, constraints, and indexes | Complete at conceptual level |
| Design multilingual storage and fallback | `multilingual-architecture.md`; translation entities | Complete, final product policy open |
| Define order, payment, enrollment, and license states | `architecture.md` state models | Complete |
| Define deletion, archive, and retention policy | `architecture.md`; `data-model.md` deletion behavior | Complete at policy level |
| Define security, events, and audit logging | `architecture.md` security and audit sections | Complete |
| Separate public settings from secrets | Settings module and API rules | Complete |
| Define administration modules and phase ownership | Architecture phase-ownership table | Complete |
| Produce architecture document, ERD, APIs, roles, and multilingual plan | Phase 1 package | Complete |

## Review findings resolved

### Password recovery persistence

The authentication workflow required recovery but the initial ERD did not represent recovery tokens. The model now includes hashed, expiring, single-use password recovery records and invalidation rules.

### Canonical locale registry

The multilingual plan referred to a shared registry without assigning persistence ownership. The backend `locales` table is now canonical, with frontend configuration validated against it.

### Reliable payment follow-up

Enrollment and license issuance were separated correctly, but the crash boundary between them needed clarification. The verified payment, paid order, enrollment, and durable license-work record now commit atomically. SpotPlayer calls remain outside the transaction.

### Refund and educational access

Refunded financial state no longer implies an unstated enrollment outcome. Access changes require a separate explicit product policy and audited enrollment transition.

## Accepted assumptions

- The first deployment is one VPS with one NestJS writer process.
- The application is a modular monolith, not microservices.
- Package is the commercial purchase unit.
- Course reuse across packages is permitted by the conceptual model.
- Short-lived access JWTs are paired with database-backed, rotated refresh sessions so bearer validation stays fast while revocation and replay detection remain authoritative on the server.
- UUIDs are used for internal/public resource identity; human-facing orders also receive a separate order number.
- Persian and English are the only safe initial scaffolding locales until the conflicting eight-language lists are resolved.
- Redis is not introduced without demonstrated operational need.

## Open decisions that do not block Phase 2 or Phase 3

| Decision | Consequence if delayed | Deadline |
| --- | --- | --- |
| Final locale list and default/base locale | Final typography and complete locale testing cannot close | Before Phase 2 approval |
| Missing-translation fallback policy | Content publication rules cannot close | Before Phase 6 |
| Enrollment duration | Access-expiry UI and policy remain provisional | Before Phase 8 |
| Refund-to-access policy | Refund operations cannot be finalized | Before Phase 9 |
| Payment provider | Adapter implementation cannot begin | Before Phase 9 |
| SpotPlayer plan/API | Publishing and license adapter cannot begin | Before Phase 10 |
| First-release optional features | Release scope remains variable | Before Phase 11 planning |

## Risks to carry forward

- SQLite requires strict adherence to a single writer deployment and short transactions.
- Provider APIs remain unknown until official documentation and subscriptions are selected.
- RTL/LTR quality depends on enforcing logical CSS properties in the design system from Phase 2 onward.
- Broad administration roles can become unsafe unless every endpoint uses the permission and resource-policy model.
- Original media storage and SpotPlayer publishing behavior cannot be finalized from assumptions.

## Exit gate

Phase 1 is approved because the system boundaries, workflows, data relationships, state ownership, permission model, security baseline, and multilingual design are sufficiently defined to guide UI/UX work and project scaffolding. Open items have owners or deadlines and do not require architectural redesign when resolved within the documented boundaries.

The next executable work is:

1. Phase 2: design the responsive public, account, learning, and administration experiences using the route areas, states, permissions, and RTL/LTR rules defined here.
2. Phase 3: scaffold the Next.js/NestJS repository, shared contracts, Docker development environment, configuration validation, health checks, and persistent SQLite/media paths.
