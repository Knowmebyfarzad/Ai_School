# Phase 1 Architecture Package

Status: reviewed and approved for implementation planning

This package converts the product roadmap into the technical decisions and boundaries needed to begin UI design, repository setup, and implementation. The administration panel and multilingual support are treated as cross-cutting concerns rather than later add-ons.

## Deliverables

- [Architecture and requirements](architecture.md): scope, actors, system context, module boundaries, deployment constraints, workflows, state models, retention, security, and implementation decisions.
- [Data model and ERD](data-model.md): entities, relationships, invariants, SQLite rules, indexing guidance, and deletion policy.
- [API catalog](api-catalog.md): versioned REST resource boundaries and the initial endpoint inventory.
- [Roles and permissions](access-control.md): RBAC model, permission vocabulary, role matrix, sensitive-operation controls, and administration ownership by phase.
- [Multilingual architecture](multilingual-architecture.md): URL, locale-selection, translation storage, fallback, RTL/LTR, formatting, and SEO policy.
- [Formal review record](review.md): roadmap traceability, review findings, accepted assumptions, risks, and the Phase 1 exit decision.

## Decisions that govern implementation

1. The application is a modular monolith: one NestJS backend process is the only writer to the SQLite database.
2. The public website, user dashboard, and administration panel are separate route areas in one Next.js application unless a later operational need justifies a split.
3. Money is stored as integer tomans. Floating-point monetary values are prohibited.
4. Payment verification, enrollment creation, and SpotPlayer license issuance are separate state transitions. A license failure never reverses a verified payment.
5. Educational content follows `Package -> Course -> Lesson -> Media`; purchases grant enrollment to a package.
6. User-facing records may be archived, but financial, access, and audit records are retained and cannot be hard-deleted through normal administration APIs.
7. Secrets are server-only. Administration UI can show configuration status, never secret values.
8. Localized UI strings and localized educational content use separate systems.
9. Reliable post-payment work is persisted in the same transaction as payment, order, and enrollment state; external provider calls occur after commit.
10. A refund records financial truth but does not silently revoke educational access. Refund/access policy requires an explicit audited action or product rule.

## Open decisions and their deadlines

| Decision | Needed before | Owner |
| --- | --- | --- |
| Final set of eight locales and default/base locale | Phase 2 final UI and Phase 6 content implementation | Product owner |
| Translation fallback behavior for missing content | Phase 6 implementation | Product owner |
| Iranian payment provider and official API documentation | Phase 9 implementation | Product/engineering |
| SpotPlayer subscription plan and official integration method | Phase 10 implementation | Product/engineering |
| Phase 11 features included in the first release | Release planning before Phase 11 | Product owner |
| Enrollment expiration policy | Phase 8 implementation | Product owner |

## Phase completion check

- [x] Actors, roles, and core user flows are defined.
- [x] NestJS modules and ownership boundaries are defined.
- [x] Initial entity relationships and invariants are defined.
- [x] Order, payment, enrollment, and license states are defined.
- [x] API versioning and initial resource catalog are defined.
- [x] Archive, deletion, and retention policies are defined.
- [x] Security, secret handling, and audit requirements are defined.
- [x] Multilingual URLs, translations, fallback, and directionality are designed.
- [x] Administration capabilities are mapped to their owning phases.
- [x] Phase 1 artifacts have received a formal consistency and gap review.

Phase 2 and Phase 3 may now begin without revisiting the foundational architecture. Open product decisions remain explicit and are required only before their listed deadlines.
