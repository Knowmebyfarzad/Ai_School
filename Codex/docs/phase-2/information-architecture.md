# Information Architecture

## Experience areas

```mermaid
flowchart TD
    Root["Localized application"] --> Public["Public store"]
    Root --> Auth["Authentication"]
    Root --> Account["User account"]
    Root --> Learn["Learning"]
    Root --> Admin["Administration"]
    Public --> Home["Home"]
    Public --> Catalog["Packages and categories"]
    Public --> Package["Package detail"]
    Public --> Content["About, contact, terms, privacy"]
    Account --> Overview["Dashboard overview"]
    Account --> Purchases["Orders and payments"]
    Account --> Library["My packages"]
    Account --> Profile["Profile, language, security"]
    Learn --> Course["Course outline"]
    Learn --> Lesson["Lesson player and progress"]
    Admin --> Operations["Users, catalog, orders, licenses, settings, audit"]
```

## Route map

All user-facing routes begin with `/{locale}`.

| Area | Route | Purpose |
| --- | --- | --- |
| Public | `/` | Storefront home, featured packages, value proposition |
| Public | `/packages` | Searchable/filterable package catalog |
| Public | `/packages/{slug}` | Package detail, curriculum, price, purchase action |
| Public | `/categories/{slug}` | Category landing page |
| Public | `/about`, `/contact` | Company and support information |
| Legal | `/terms`, `/privacy` | Localized legal content |
| Auth | `/auth/login`, `/auth/register` | Account access and creation |
| Auth | `/auth/forgot-password`, `/auth/reset-password` | Password recovery |
| Account | `/account` | Learning-first dashboard summary |
| Account | `/account/packages` | Purchased package library |
| Account | `/account/orders` | Orders and payment statuses |
| Account | `/account/orders/{id}` | Order and transaction detail |
| Account | `/account/profile` | Personal information and language |
| Account | `/account/security` | Password and active sessions |
| Learn | `/learn/{packageSlug}` | Package/course outline and progress |
| Learn | `/learn/{packageSlug}/{lessonSlug}` | Authorized lesson and player |
| Admin | `/admin` | Permission-aware operational overview |
| Admin | `/admin/users` | User and session management |
| Admin | `/admin/packages` | Packages, courses, lessons, translations |
| Admin | `/admin/media` | Upload and processing management |
| Admin | `/admin/orders` | Orders, payments, reconciliation, reports |
| Admin | `/admin/enrollments` | Educational access management |
| Admin | `/admin/licenses` | SpotPlayer status and retries |
| Admin | `/admin/settings` | Public and safe operational settings |
| Admin | `/admin/audit` | Audited activity history |

## Global navigation

### Public header

- Brand/home
- Packages
- Categories
- About
- Language selector
- Search
- Login or account entry
- Cart when cart functionality is available

On mobile, primary navigation moves into a modal drawer. Search remains directly reachable. Language selection is never hidden behind account settings.

### Account navigation

Desktop uses a compact side navigation with Overview, My packages, Orders, Profile, and Security. Mobile uses a top-level account selector or menu and keeps the current page title visible.

### Learning navigation

Desktop uses a collapsible curriculum rail beside the lesson content. Mobile presents curriculum in a labeled drawer. Previous/next lesson actions remain near the lesson content, not inside global navigation.

### Administration navigation

Desktop uses a permission-filtered side navigation grouped as Overview, People, Content, Commerce, Access, and System. Mobile uses a drawer. Hidden modules are omitted, while direct unauthorized routes show a permission-denied state rather than a misleading not-found page.

## Primary journeys

### Browse and purchase

1. Arrive in an appropriate locale.
2. Browse/search packages.
3. Review package value, curriculum, language, requirements, and price.
4. Register or authenticate when checkout requires it.
5. Review the order and definitive total in tomans.
6. Continue to the payment provider.
7. Return to a neutral verification screen.
8. See verified success, failure, cancellation, or pending-review guidance.
9. Enter the purchased package when enrollment exists.

### Resume learning

1. Open the account dashboard.
2. Select a recently accessed or purchased package.
3. Resume the last available lesson.
4. Use the official player.
5. Progress saves independently and shows a last-saved indication.
6. Navigate to the next authorized lesson.

### Publish translated content

1. Find a package in administration.
2. Edit the base-language content and curriculum.
3. Inspect translation completeness by locale.
4. Resolve missing required fields and validation errors.
5. Preview the public presentation.
6. Publish through an explicit command with confirmation.
7. Record the administrator and change in the audit log.

### Reconcile a payment problem

1. Find the order or payment using safe identifiers.
2. Inspect redacted callback and verification history.
3. Request official provider reconciliation.
4. Observe the resulting verified, failed, or pending-review state.
5. Never manually set a payment to verified.

## Search and filtering

- Public search covers published package titles, summaries, and categories in the resolved locale.
- Administration list pages keep search, status, locale, and date filters in a consistent toolbar.
- Applied filters are visible and removable.
- Filter state is encoded in the URL when useful for sharing and back navigation.
- Empty results distinguish “no records exist” from “no records match these filters.”
