# Key Page Specifications

## Storefront home

### Purpose

Explain the store quickly, help visitors discover relevant packages, and establish trust without overwhelming them.

### Structure

1. Header with navigation, search, language, and account entry
2. Focused hero with one primary catalog action
3. Featured or recently published packages
4. Category shortcuts
5. Learning/value explanation
6. Trust/support information
7. Footer with legal and contact navigation

### Acceptance criteria

- Primary purpose and action are visible without relying on imagery.
- Featured packages show localized title, concise summary, price in tomans, and status/action.
- Layout works in Persian RTL and English LTR.
- Missing translations follow the approved fallback indicator.
- Loading and empty featured-content states do not break the page hierarchy.

## Package detail

### Structure

- Breadcrumbs
- Package title, description, language/fallback indicator, and price
- Primary purchase or owned-access action
- Curriculum grouped by course and lesson
- Requirements, intended audience, and access terms
- Related packages only when real data exists

### Acceptance criteria

- Purchase price and unit are unambiguous.
- Owned users see “Continue learning” instead of a purchase action.
- Curriculum expansion is keyboard accessible.
- Unavailable/unpublished lessons are not leaked through public APIs or UI.
- Legal/access terms are available before checkout.

## Checkout and payment return

### Structure

- Order summary with immutable server-calculated prices
- Account/contact context
- Payment provider handoff action
- Terms acknowledgment when required
- Return-state screen for verifying, success, failure, cancellation, and pending review

### Acceptance criteria

- Client display never claims payment success before verification.
- Repeated submission cannot create duplicate orders or attempts.
- Returning during provider delay shows a calm pending-verification state.
- Verified payment with delayed license issuance shows successful purchase plus access-preparation status.

## User dashboard

### Structure

- Greeting and account context
- Continue-learning item when progress exists
- Purchased package library
- Recent order/payment state requiring attention
- Relevant account notices

### Acceptance criteria

- Learning is the primary focus, not generic metrics.
- Users without purchases get a useful catalog action.
- Expired or revoked access is clearly distinguished from technical playback errors.
- Progress is labeled and not inferred when data is absent.

## Lesson page

### Structure

- Package/course context
- Authorized player region
- Lesson title and localized description
- Curriculum navigation
- Previous/next actions
- Progress/save status

### Acceptance criteria

- Access is checked on every authorized request.
- Player errors preserve the lesson and navigation context.
- Mobile curriculum is accessible through a labeled drawer.
- Keyboard focus does not become trapped by the player integration.
- No raw private media URL is exposed.

## Administration overview

### Purpose

Provide permission-aware operational entry points and actionable exceptions, not vanity metrics.

### Structure

- Navigation grouped by People, Content, Commerce, Access, and System
- Items requiring attention: failed translations, pending payment reviews, license failures, or unhealthy dependencies
- Recent permitted audit events
- Direct actions appropriate to the administrator’s permissions

### Acceptance criteria

- Modules without permission are omitted from navigation.
- Direct unauthorized routes display permission denied.
- Metrics are included only when backed by defined data.
- External-service outages are distinguished from failed business operations.

## Administration list and edit pattern

### Structure

- Page title and authorized primary action
- Search and consistent filters
- Applied-filter summary
- Table/list with explicit status and row actions
- Pagination
- Detail/edit form with save, validation, and audit-relevant confirmation

### Acceptance criteria

- Filters survive navigation when appropriate.
- Empty, filtered-empty, loading, and error states are distinct.
- Destructive and publication actions are explicit commands.
- Sensitive changes require a reason and show the affected record.
- Tables remain usable at narrow widths without shrinking text below readable sizes.
