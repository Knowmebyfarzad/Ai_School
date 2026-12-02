# Design System

## Visual direction

The product should feel calm, credible, and learning-focused rather than promotional or crowded. The public store uses generous whitespace and clear package hierarchy. Account and administration surfaces are denser but retain the same typography, spacing, and interaction language.

The initial direction uses a deep blue primary color, warm amber for restrained emphasis, neutral surfaces, and green/red only for semantic success/error states. Final brand colors remain adjustable during visual review.

## Design tokens

Tokens use semantic names and are mapped to Tailwind configuration or CSS variables during Phase 3.

### Color roles

| Token | Use |
| --- | --- |
| `canvas` | Application background |
| `surface` | Cards, menus, forms, and side navigation |
| `surface-subtle` | Secondary grouping and table headers |
| `text` | Primary readable text |
| `text-muted` | Supporting text that still meets contrast requirements |
| `border` | Dividers and control boundaries |
| `primary` | Primary actions, active navigation, focus identity |
| `primary-contrast` | Content on primary surfaces |
| `accent` | Limited promotional or learning-progress emphasis |
| `success`, `warning`, `danger`, `info` | Semantic states paired with text/icons |

### Typography

- Use a UI font with complete Persian/Arabic and Latin coverage; select the final family after testing both scripts together.
- Base body size: 16px equivalent; supporting text never below 12px.
- Maintain comfortable line height for Persian diacritics and mixed-script content.
- Use at most four heading levels in product pages.
- Tabular numerals are preferred for prices, reports, and order identifiers.

### Spacing and shape

- Spacing follows a 4px base scale, with common steps 4, 8, 12, 16, 24, 32, 48, and 64.
- Interactive targets are at least 44 by 44 CSS pixels on touch layouts.
- Border radii are restrained and consistent: small for controls, medium for cards/dialogs.
- Shadows indicate floating layers only; ordinary cards rely primarily on surface and border separation.

## Responsive layout

| Range | Behavior |
| --- | --- |
| Small: below 640px | Single column, drawers for global/side navigation, stacked forms and actions |
| Medium: 640–1023px | Flexible two-column layouts where content permits; compact navigation |
| Large: 1024px and above | Full public header, account/admin rails, wider tables and curriculum layouts |

Breakpoints guide reflow rather than target specific devices. Content must remain usable at 320px and at 200% browser zoom.

## Core components

### Actions

- Primary button: one dominant action per local action group.
- Secondary button: reversible or lower-priority action.
- Ghost button: navigation or low-emphasis utility.
- Destructive button: reserved for confirmed destructive actions; never used merely to attract attention.
- Link: navigation rather than state mutation.

Buttons show loading without changing width dramatically and prevent accidental duplicate submission while preserving an accessible status announcement.

### Forms

- Every field has a persistent label; placeholders are examples, not labels.
- Required status is communicated in text.
- Validation appears beside the relevant field and in a focusable summary when submission fails.
- Password fields support reveal/hide and explain requirements before failure.
- Monetary values show the toman unit outside or alongside the editable numeric value.
- Destructive or sensitive changes request current-password/recent-authentication confirmation where required.

### Data presentation

- Cards summarize packages and bounded overview information.
- Tables are used for administration comparisons and exact record lookup.
- Mobile table behavior is chosen per dataset: horizontal containment for truly tabular data, or labeled record rows when comparison is not essential.
- Status labels include text and semantic iconography.
- Pagination communicates the current range and supports keyboard navigation.

### Feedback

- Inline validation for field-specific problems.
- Toasts only for short-lived confirmation; critical errors remain visible in context.
- Dialogs for decisions requiring confirmation or focused input.
- Banners for system-wide or page-wide conditions.
- Skeletons match the shape of expected content and are not used for immediate local actions.

## Shared states

Every data-driven page defines:

| State | Required behavior |
| --- | --- |
| Loading | Preserve layout, announce loading, prevent duplicate actions |
| Empty | Explain what is absent and offer a relevant permitted next action |
| Filtered empty | Explain that filters produced no matches and allow clearing them |
| Error | State what failed, preserve entered data, and offer a safe retry where possible |
| Offline/external outage | Distinguish local success from provider unavailability |
| Success | Confirm the completed action and show the next useful action |
| Permission denied | Name the unavailable capability without exposing sensitive data |
| Archived/inactive | Keep state visible and prevent invalid actions |

Payment success is displayed only after backend verification. A SpotPlayer problem appears as an access-preparation issue, never as payment failure.

## RTL and localization

- Use CSS logical properties and direction-aware layout primitives.
- Do not reverse semantic sequences such as progress chronology or media controls without design justification.
- Mirror directional icons such as arrows; do not mirror logos, play icons, or neutral symbols.
- Keep emails, URLs, codes, and order IDs readable with bidirectional isolation.
- Allow at least 35% text expansion in buttons, navigation, and form labels.
- Format dates and numbers through locale APIs; stored values remain unchanged.
- Prices always include the toman unit and never convert based on locale.

## Accessibility

- Meet WCAG 2.2 AA contrast and interaction expectations.
- All functionality is keyboard accessible with a visible focus indicator.
- Pages have one clear H1 and logical heading order.
- Landmarks and skip links support efficient navigation.
- Inputs have programmatic labels, descriptions, and error relationships.
- Dialogs manage focus and return it to their trigger.
- Motion respects `prefers-reduced-motion`.
- Video/player integration includes the accessibility features officially supported by the selected SpotPlayer plan; unsupported requirements remain visible risks.
- Language changes update both `lang` and `dir` at the document root.

## Administration safety patterns

- Publication, archive, access revocation, license revocation, and reconciliation are explicit command actions.
- Confirmation text states the target and consequence.
- Required reasons use structured fields where auditing needs them.
- Secret settings show only configured/not configured and replacement controls.
- Financial results distinguish provider truth, local processing state, and operator actions.
- The UI never exposes a control that directly sets an order to paid.
