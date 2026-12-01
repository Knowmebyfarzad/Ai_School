# Roles and Permissions

## Model

Authorization uses RBAC with fine-grained permissions. Roles are permission bundles; backend policies evaluate permissions and relevant ownership/state conditions. UI hiding is convenience, not security.

Customer and learner are not separate administrative roles. Any authenticated user can become a learner when an active enrollment exists.

## Initial roles

| Role | Purpose |
| --- | --- |
| `USER` | Account, order, and learning access limited to owned resources |
| `CONTENT_EDITOR` | Catalog, translations, and media work without financial or role access |
| `SUPPORT_AGENT` | User/order/access investigation and narrowly controlled support actions |
| `FINANCE_OPERATOR` | Payments, reconciliation, sales reports, and exports |
| `ADMIN` | Broad operations except reserved super-administrator controls |
| `SUPER_ADMIN` | Role assignment and highest-risk settings; assigned to very few people |

## Permission vocabulary

Permissions use `resource.action`, including:

```text
users.read
users.status.manage
sessions.read
sessions.revoke
roles.read
roles.manage
roles.assign
catalog.read
catalog.write
catalog.publish
catalog.archive
translations.read
translations.write
translations.publish
media.read
media.upload
media.archive
orders.read
payments.read
payments.reconcile
reports.sales.read
reports.sales.export
enrollments.read
enrollments.grant
enrollments.revoke
licenses.read
licenses.retry
licenses.revoke
licenses.renew
settings.read
settings.manage
audit.read
operations.health.read
```

## Initial role matrix

Legend: `Y` granted, `C` conditionally granted with ownership or workflow restrictions, `-` not granted.

| Capability | User | Content editor | Support | Finance | Admin | Super admin |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| Own profile, sessions, orders, learning | C | C | C | C | C | C |
| Read users | - | - | Y | - | Y | Y |
| Block/reactivate users | - | - | C | - | Y | Y |
| Read/revoke user sessions | - | - | C | - | Y | Y |
| Read roles | - | - | - | - | Y | Y |
| Manage/assign roles | - | - | - | - | - | Y |
| Read/write catalog | - | Y | - | - | Y | Y |
| Publish/archive catalog | - | C | - | - | Y | Y |
| Manage translations | - | Y | - | - | Y | Y |
| Upload/archive media | - | Y | - | - | Y | Y |
| Read orders | C | - | Y | Y | Y | Y |
| Read payments | C | - | C | Y | Y | Y |
| Reconcile payments | - | - | - | Y | Y | Y |
| Read/export sales reports | - | - | - | Y | Y | Y |
| Read enrollments | C | - | Y | - | Y | Y |
| Grant/revoke enrollment | - | - | C | - | Y | Y |
| Read/retry licenses | C | - | C | - | Y | Y |
| Revoke/renew licenses | - | - | - | - | Y | Y |
| Read settings/health | - | - | - | - | Y | Y |
| Manage non-secret settings | - | - | - | - | C | Y |
| Read audit logs | - | - | - | - | Y | Y |

## Conditions and separation of duties

- Users access only their own resources unless a separate share/support mechanism is explicitly introduced.
- Support agents see only the personal and financial fields required for support; full provider payloads and secrets remain hidden.
- Support enrollment corrections require a reason and audit record and may be limited to restoration of previously valid access.
- Finance operators may request reconciliation through the provider but cannot manually declare a payment successful.
- Content editors may publish only when granted `catalog.publish`; teams may reserve this permission for admins.
- Only super administrators manage role definitions and role assignments initially.
- An actor cannot grant a role containing permissions they are not allowed to delegate.
- The last active super administrator cannot be blocked, demoted, or deleted.
- High-risk actions require recent authentication; production may add two-person approval for role, finance, or access corrections.

## Resource-policy checks

RBAC answers whether an action type is allowed. Policies also verify:

- Ownership for user resources
- Enrollment validity and expiry for learning content
- Publication status for public catalog access
- Current state permits the requested transition
- Acting user is not violating self-management restrictions
- Required reason, idempotency key, or recent authentication is present
- Requested locale is enabled and translation state permits publication

## Administrative audit requirements

Every successful or failed sensitive administration mutation records actor, effective permissions, target, action, outcome, request ID, reason, and safe before/after changes. Reads are audited when they expose sensitive reports, exports, payment detail, audit logs, or operational configuration.
