# Phase 7 Backend — Public Storefront and Multilingual APIs

**Status:** Backend scope complete; UI work intentionally deferred.

## Delivered

- Public published-package listing with pagination, search, category filtering, price ranges, and sorting.
- Published package detail endpoint with published courses, lessons, safe media metadata, translations, locale fallback, and SEO fields.
- Public category listing limited to categories connected to published packages.
- Public enabled-locale endpoint exposing display names, direction, ordering, and the default locale.
- Public translated settings endpoint for homepage, policy, contact, and other public content contracts.
- Protected administrator endpoints for enabling/disabling locales, changing the default locale, and managing translated public settings.
- Category publication lifecycle endpoint under the existing catalog permission model.
- Validation for locale uniqueness, JSON-safe public settings, default-locale invariants, and protected settings changes.

## API areas

- `GET /api/v1/catalog/locales`
- `GET /api/v1/catalog/categories?locale=fa`
- `GET /api/v1/catalog/packages?locale=fa&search=python&category=ai&page=1&pageSize=20`
- `GET /api/v1/catalog/packages/:slug?locale=fa`
- `GET /api/v1/catalog/settings?locale=fa&prefix=public.`
- `GET /api/v1/catalog/settings/:key?locale=fa`
- `GET /api/v1/admin/public/locales`
- `PATCH /api/v1/admin/public/locales/:code`
- `GET /api/v1/admin/public/settings`
- `PUT /api/v1/admin/public/settings/:key`
- `POST /api/v1/admin/catalog/categories/:id/status`

## Acceptance evidence

- API suite: 16 tests passed, including catalog filters, package details, translation fallback, public settings, locale management, authentication, RBAC, database integrity, and media validation.
- API typecheck and production build pass.
- Runtime routes are registered under the versioned `/api/v1` prefix.

## Deliberate boundary

The Next.js storefront and visual language work are not part of this milestone. They can consume these contracts later. Payment, enrollment, learning progress, SpotPlayer, and deployment remain in their roadmap phases.
