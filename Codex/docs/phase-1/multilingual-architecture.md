# Multilingual Architecture

## Goals

- Support approximately eight locales without redesigning URLs or database tables.
- Support RTL and LTR from the initial design system.
- Separate application-interface translations from catalog/content translations.
- Preserve a user's explicit choice above all automatic signals.
- Make missing translations visible and predictable rather than silently mixing languages.

## Locale registry

Use one canonical locale registry represented by the backend `locales` table and exported as a versioned shared configuration for frontend validation/build behavior. Each entry contains:

- BCP 47 locale code, such as `fa`, `en`, or `pt-BR`
- Display name and native display name
- Text direction: `rtl` or `ltr`
- Enabled status
- Whether it is the default locale
- Formatting configuration where runtime defaults are insufficient

Runtime enablement and the default locale come from the backend registry. The frontend keeps only the locale metadata required during routing/build and must fail validation when it disagrees with the canonical codes or directions.

The roadmap contains two inconsistent preliminary language lists. Therefore, only Persian and English should be assumed during scaffolding; the complete eight-locale list and base locale require product approval before Phase 2 is finalized.

## URL strategy

Every public and user-facing page uses a locale prefix:

```text
/fa/
/en/packages/example-package
/de/account/orders
```

- The default locale is also prefixed to avoid two URL forms for the same page.
- Stable content slugs are initially shared across locales. Localized slugs may be introduced later only with a redirect/alias design.
- Locale middleware validates the prefix, applies redirects only when no explicit valid locale is present, and never overrides a manual selection.
- API routes are not locale-prefixed.

## Locale resolution priority

1. Explicit locale in the current URL or a new manual selection
2. Saved authenticated-user preference
3. Locale cookie
4. Browser `Accept-Language`
5. GeoIP-derived suggestion, if enabled
6. Configured default locale

When a user manually chooses a language, update the URL and cookie; if authenticated, also update their account preference. GeoIP is a suggestion only and never changes an established choice.

## UI translations

Next.js uses `next-intl` message files organized by locale and feature namespace, for example:

```text
messages/
  en/
    common.json
    auth.json
    catalog.json
  fa/
    common.json
    auth.json
    catalog.json
```

- Message keys are stable semantic identifiers, not source sentences.
- CI validates JSON shape, required base-locale keys, placeholder consistency, and unused/invalid messages where tooling permits.
- Server and client components receive the same resolved locale.
- Error codes from the API are stable; the frontend maps them to translated user messages instead of relying on backend English prose.

## Content translations

Packages, courses, lessons, categories, and localized pages use separate translation tables. Each root record contains `base_locale`; each translation row contains locale, fields, and translation status.

Benefits over JSON translation columns include:

- Database uniqueness for one translation per entity/locale
- Independent publication and completeness status
- Queryable missing-translation reports
- Clear validation and auditing per translation
- No schema changes when enabling a locale

## Fallback policy

The mechanism is defined now; the final product choice remains open.

Recommended resolution:

1. Use a published translation for the requested locale.
2. If locale variants are configured, try the explicit variant fallback, such as `pt-BR -> pt`.
3. Use the entity's published base-locale translation if product policy permits fallback.
4. Otherwise treat the content as unavailable in that locale.

Whenever fallback content is displayed, return the actual resolved locale and show a small, translated indication that the content is in another language. Never assemble one page from unrelated field-by-field locale fallbacks unless explicitly designed and tested.

Checkout, legal terms, and other consent-sensitive content may require a stricter no-fallback or explicit-acknowledgment policy.

## Direction and layout

- Set `<html lang>` and `<html dir>` from the resolved locale.
- Use CSS logical properties such as `margin-inline-start`, not left/right assumptions.
- Icons that imply direction are mirrored; neutral brand and media icons are not.
- Tables, breadcrumbs, forms, modals, pagination, charts, and mixed-direction text are tested in both directions.
- User-entered content uses safe direction handling for emails, URLs, numbers, and code.

## Formatting

- Use `Intl.DateTimeFormat`, `Intl.NumberFormat`, and locale-aware plural rules.
- Store timestamps in UTC and format them for the viewer's locale/timezone.
- Internal money remains integer tomans independent of locale.
- Display a translated toman unit consistently; never infer or convert currency from locale.
- Persian/Arabic digit presentation is a UI decision and does not change stored numeric values.

## SEO

- Each translated public page has a self-canonical URL.
- Emit `hreflang` only for published, genuinely available translations.
- Add `x-default` according to the final default/fallback policy.
- Localize title, description, structured data text, and Open Graph text where translations exist.
- Avoid indexing fallback duplicates as though they were distinct translations; canonical/noindex policy must reflect the selected fallback behavior.

## Administration requirements

- Show translation completeness by entity and locale.
- Filter content by missing, draft, review, and published translations.
- Prevent publishing required locales with missing mandatory fields.
- Record translator/editor and publication changes in the audit log.
- Manage enabled locales and the default locale only with `settings.manage`.
- Disabling a locale does not delete its translations or invalidate historical URLs without a redirect decision.

## Testing requirements

- Locale resolution priority, cookie persistence, and authenticated preference
- Direct navigation to every locale prefix
- `Accept-Language` parsing and unsupported locales
- GeoIP absence, error, and disagreement with user choice
- Translation fallback and unavailable-content behavior
- RTL/LTR layouts at mobile, tablet, and desktop sizes
- Dates, numbers, tomans, pluralization, and mixed-direction strings
- Canonical and `hreflang` correctness
- API responses containing requested/resolved locale metadata
