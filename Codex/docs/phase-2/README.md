# Phase 2 UI and UX Design Package

Status: complete — default UI established

Phase 2 translates the approved architecture into a coherent responsive experience for the public store, user account, learning area, and administration panel. It is intentionally implementation-aware without coupling the design to unfinished backend integrations.

## Deliverables

- [Information architecture](information-architecture.md): route map, navigation, page inventory, and primary user journeys.
- [Design system](design-system.md): visual foundations, responsive behavior, accessibility, RTL/LTR rules, components, and shared UI states.
- [Page specifications](page-specifications.md): requirements and acceptance criteria for the highest-priority screens.
- Interactive prototype: initial storefront, learner dashboard, and administration-shell concepts for visual review.
- [Default website UI](../../website): responsive bilingual storefront implementation used as the editable visual baseline.

## Phase decisions

1. Mobile-first layouts use logical CSS properties so the same components support RTL and LTR.
2. The public store prioritizes package discovery and trust; the authenticated dashboard prioritizes access to purchased learning.
3. Administration navigation follows business modules and permissions rather than mirroring database tables.
4. Status is never communicated by color alone; every state has text and, where helpful, an icon.
5. Destructive, financial, access, and publication actions require explicit confirmation and show their consequences.
6. Persian and English are the prototype locales until the final language set is approved.
7. All money is displayed as integer tomans with locale-aware digit formatting and an explicit unit.

## Phase completion criteria

- [x] Information architecture and page inventory are defined.
- [x] Responsive navigation patterns are defined for all route areas.
- [x] Design tokens and shared component rules are defined.
- [x] Loading, empty, error, success, and permission-denied states are specified.
- [x] RTL/LTR and accessibility rules are specified.
- [x] Initial visual prototype covers the three principal product surfaces.
- [x] Default visual direction is established as the iteration baseline.
- [x] Public storefront has a responsive high-fidelity default implementation.
- [x] Persian RTL and English LTR behavior are demonstrated in the default UI.

Phase 2 is complete. The final eight-locale list remains a product decision for later content and localization work, but does not block the approved Persian/English design baseline. Requested visual changes should be applied to the default website UI while preserving the design-system rules.
