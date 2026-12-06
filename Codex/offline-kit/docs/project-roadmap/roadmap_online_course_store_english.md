# Online Store Development Roadmap for Educational Packages

> **Document status:** Consolidated version based on the project's current decisions
> **Objective:** To design, develop, test, and launch a dedicated online store for selling educational packages, including a user dashboard, an administration panel, payments in Iranian tomans, and secure video playback.

---

## Project Principles and Finalized Decisions

### 1. Overall Product Structure

- The store will be custom-built. It will not simply use a pre-built e-commerce template.
- The educational content structure will be:

  `Package → Courses → Lessons → Media`

- The website will include a public-facing section, a user dashboard, and an administration panel.
- The administration panel **is not a separate phase**. Its capabilities will be implemented alongside the development of each relevant section, within the corresponding phase.
- The final videos have not been recorded yet. Therefore, this roadmap does not include a separate phase for preparing or recording videos. The media-management infrastructure will be built so that the actual content can be added later.

### 2. Core Technology Stack

| Area | Selected Technology |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Forms and client-side validation | React Hook Form, Zod |
| Backend | NestJS, TypeScript, RESTful API |
| Backend architecture | Modular Architecture, API Versioning |
| Database | SQLite as the primary database |
| ORM | Prisma |
| Infrastructure | Ubuntu, Docker, Docker Compose, Nginx |
| Media processing | FFmpeg only if there is an actual need |
| Video playback and protection | SpotPlayer and its Web Player, using its official methods and APIs |
| Queue and caching | Redis only if a real need is demonstrated; it is not an initial requirement |

### 3. Important Technical and Business Decisions

- **SQLite will be the only primary database.** Using another database as the primary database is outside the scope of the current project.
- SQLite will be stored on a local, persistent VPS volume. SQLite-compatible configuration and practices must be followed, including WAL mode, enabled Foreign Keys, Busy Timeout, transactions, and backups.
- The SQLite architecture will use a single Backend writer instance for the database file. Running multiple independent Backend instances that write to the same shared file simultaneously, or placing the database file on a Network File System, is not allowed in the current design.
- All financial calculations throughout the system will use **tomans and integer values**. Floating-point numbers must not be used for monetary amounts. Field names must be explicit, such as `price_toman` and `amount_toman`.
- Payments will be processed through an Iranian rial payment provider connected to the Shetab payment network. The provider and its actual API documentation must be selected before final implementation.
- A `PaymentProvider Interface` will be created so that the integration with the selected provider remains independent and replaceable. No fabricated API endpoint, key, or response may be introduced into the project.
- An order will be marked as Paid only after the Backend has definitively verified the payment. Educational access (Enrollment) will then be created.
- A SpotPlayer error must not cause a successful payment to be treated as failed. License issuance must be independent, retryable, and idempotent.
- The original video files will be stored on the project's own VPS. However, the method of publishing, transferring, or hosting media required by SpotPlayer must be determined according to its official documentation and the features available in the actual subscription plan. We must not assume that SpotPlayer can necessarily play raw files directly from the VPS.
- Secrets and confidential keys must be stored only on the server. They must never leak to the Frontend or into public API responses.

### 4. Multilingual Policy

- Multilingual support must be considered from the beginning of the project. Adding languages near the end of development must not require redesigning the database or URL structure.
- The current target is support for approximately **8 languages**. The current proposed list, pending final approval, is:
  - English
  - Persian
  - Portuguese
  - Brazilian Portuguese
  - Spanish
  - German
  - Russian
- Language prefixes will be used in URLs; for example, `/fa/` and `/en/`.
- The proposed technical solution for managing translations is `next-intl` on the Frontend, with a separate translation structure in the Backend and database.
- Language selection will follow this priority order:
  1. The user's manual selection. This always has the highest priority.
  2. The language saved in the user's account, if the user is logged in.
  3. The browser's preferred language from `Accept-Language`.
  4. The approximate country detected from the IP address, used only to suggest an initial language.
  5. The website's default language.
- IP detection must not change the language against the user's explicit choice. An IP-based location is not necessarily an accurate indication of the user's language.
- The selected language will be saved in a Cookie and, for logged-in users, in their account settings.
- UI translation will be separate from educational content translation. Separate translation structures will be considered for Packages, Courses, Lessons, Categories, and content pages.
- Persian and Arabic must correctly support RTL, while the other listed languages must support LTR. Date, number, and text formatting must also follow the relevant Locale.
- A clear Fallback policy will be defined for content that has not been translated. For example, the base-language version may be displayed while identifying the original language of the content.
- Pricing and financial logic will remain independent of the selected language and will continue to use tomans only.

---

# Phase 1: Requirements Analysis, Architecture, and Database Design

## Objective

Translate the project requirements into a clear technical architecture and define the data structure and module boundaries before starting the main implementation.

## Main Tasks

- Identify user roles and access levels: visitor, user, administrator, and any potential administrative roles.
- Define the main user flows: viewing a product, registration, purchasing, payment, receiving access, and viewing educational content.
- Identify the Backend modules, including Users, Auth, Packages, Courses, Lessons, Media, Orders, Payments, Enrollments, SpotPlayer, Settings, and Reports.
- Design the Modular Architecture in NestJS and define API versioning.
- Design the data model and relationships using Prisma and SQLite.
- Design the translation structure and multilingual architecture from the beginning.
- Define the status models for orders, payments, educational access, and license issuance.
- Define policies for deletion, archiving, and retention of important records, especially orders and payments.
- Design the initial security policies, event logging, and Audit Log.
- Define the boundary between public settings and confidential information.

## Administration Panel Scope in This Phase

- Identify the modules and areas that administrators need to control.
- Define administrator roles, Permissions, and access boundaries.
- Determine in which phase each administrative capability will be built, alongside its corresponding core feature.

## Expected Deliverables

- Project architecture document.
- ERD diagram and initial database model.
- List of modules and core APIs.
- Roles and permissions map.
- Technical plan for multilingual support and translation Fallbacks.

## Phase Completion Criteria

The system's core structure, data relationships, modules, roles, and architectural decisions must be clear and ready for implementation.

---

# Phase 2: UI/UX Design and Design System

## Objective

Design a consistent user experience and visual language for the public website, user dashboard, and administration panel.

## Main Tasks

- Define a simple, minimal, and professional visual style.
- Design the store's main pages and purchasing flow.
- Design the page structures for Packages, Courses, and Lessons.
- Design responsive layouts for mobile phones, tablets, and desktops.
- Design shared components such as buttons, forms, inputs, Modals, tables, filters, error messages, and success notifications.
- Design Loading, Empty, Error, and Success states.
- Plan for eight languages and both RTL and LTR directions.
- Define colors, typography, spacing, and sizing in a way that supports future expansion.

## Administration Panel Scope in This Phase

- Design the administration panel's basic structure, including the Sidebar, Header, and Dashboard.
- Design common administration patterns: tables, search, filters, pagination, create/edit forms, and deletion confirmations.
- Design administrative components for different screen sizes.
- Consider the ability to configure selected parts of the website's appearance through the administration panel.

## Expected Deliverables

- Designs for key pages.
- Design System and core components.
- A consistent visual pattern for the public website, user dashboard, and administration panel.

## Phase Completion Criteria

The key pages and components must be designed, and Frontend implementation must be able to begin using a consistent visual language.

---

# Phase 3: Development Environment Setup and Initial Infrastructure

## Objective

Build a repeatable environment for developing, testing, and running the project.

## Main Tasks

- Create the Repository structure and organize the Frontend and Backend folders.
- Set up Next.js and NestJS with TypeScript.
- Configure Tailwind CSS and code-quality tools.
- Create Dockerfiles and configure Docker Compose for the required services.
- Prepare the development environment and Environment files.
- Configure communication between the Frontend and Backend.
- Prepare Nginx as a Reverse Proxy for the target environment.
- Define initial Logging and Health Checks.
- Create persistent volumes for SQLite and the required media and Backup paths.
- Define how Secrets will be managed and how Development and Production configurations will be separated.

## Administration Panel Scope in This Phase

- Prepare independent routes and a Layout for the administration panel.
- Build the initial structure of administrative pages and shared components, without implementing every feature yet.
- Prepare the protection mechanism for administrative routes. The final integration with RBAC will be completed in the authentication phase.

## Expected Deliverables

- Runnable Frontend and Backend projects.
- Initial Docker Compose configuration.
- Initial communication between the Frontend and Backend.
- Environment, Logging, and Volume structure.

## Phase Completion Criteria

The development environment must run using documented instructions, and the basic project structure must be ready for continued development.

---

# Phase 4: Backend Core and Database Implementation

## Objective

Build a reliable system core, connect Prisma to SQLite, and implement the data infrastructure and general-purpose APIs.

## Main Tasks

- Implement the database Schema according to the architecture defined in Phase 1.
- Set up Prisma ORM and Migrations.
- Define Foreign Keys and Referential Integrity.
- Define the required Indexes based on query patterns.
- Use Database Transactions correctly for multi-step operations.
- Enable and verify Foreign Keys in SQLite.
- Configure WAL and Busy Timeout appropriately for the runtime environment.
- Implement the Service, Controller, and Module layers in NestJS.
- Define API error and response standards, along with server-side Validation.
- Implement API Versioning.
- Implement basic event recording and Audit Logging.
- Design a Backup and Restore mechanism that is compatible with SQLite.
- Restrict the runtime architecture to a single Backend writer for the shared SQLite database file.

## Administration Panel Scope in This Phase

- Implement the foundational APIs and services on which the administrative pages in later phases will depend.
- Prepare a mechanism for recording administrative changes and associating each change with the responsible administrator.
- If needed, implement the public system-settings API. The complete interface for each setting will be built in the phase related to that setting.

## Expected Deliverables

- Initial database and executable Migrations.
- Backend core and API standards.
- Core services and error handling.
- Initial Backup/Restore mechanism and basic Audit Log.

## Phase Completion Criteria

Data must be stored with correct relationships and constraints, and the foundational APIs must be verifiable through initial tests.

---

# Phase 5: Authentication, Users, and Access Control

## Objective

Create a secure system for registration, login, session management, and access control for users and administrators.

## Main Tasks

- Registration, login, and logout.
- Validate input data with Zod on the Frontend and independent Validation on the Backend.
- Securely hash passwords using PBKDF2-HMAC-SHA256 with unique salts.
- Use secure Cookies with correctly configured `HttpOnly`, `Secure`, and `SameSite` attributes.
- Implement Sessions or Refresh Token Rotation, with secure invalidation of previous sessions.
- Implement password recovery and password changes.
- Implement RBAC and granular Permissions.
- Protect administrative routes and APIs.
- Apply Rate Limiting to login and sensitive operations.
- Address CSRF, XSS, and SQL Injection at the relevant layers.
- Record Login History and important security events.
- Allow users to view and revoke their active sessions and devices.

## Administration Panel Scope in This Phase

- Enable secure administrator login.
- Fully protect administrative routes and operations based on Roles and Permissions.
- Create a user-management page and account-status controls.
- Allow accounts to be blocked or reactivated according to the administrator's Permissions.
- Display users' login history and sessions within the administrator's access scope.

## Expected Deliverables

- Complete authentication system.
- Role-based access control.
- Initial user-management panel.
- Security-event logging and session management.

## Phase Completion Criteria

Regular users must not be able to access administrative resources, and sensitive operations must only be performed with valid authentication and authorization.

---

# Phase 6: Content Management, Courses, and Media Infrastructure

## Objective

Build the system for creating, editing, and publishing the educational structure, and prepare the infrastructure for managing media files.

## Main Tasks

- Implement the Package, Course, Lesson, and Media structure.
- Define Draft, Published, Inactive, and Archived statuses.
- Implement Categories and content display ordering.
- Support multilingual content for Packages, Courses, Lessons, and Categories.
- Define the primary language of each content item and the Fallback policy when a translation is unavailable.
- Prepare file uploads, file-type and file-size validation, and metadata management.
- Define where original files will be stored on the VPS and establish access policies for them.
- Plan media processing with FFmpeg only for cases where it is genuinely required.
- Avoid any dependency on the final video recordings; the system must allow the actual content to be added when it becomes available.

## Administration Panel Scope in This Phase

- Manage Packages: create, edit, publish, archive, and perform controlled deletion.
- Manage Courses and Lessons.
- Manage Categories and content ordering.
- Manage Media files, metadata, and processing status.
- Manage translations for each content item in the active languages.
- Display incomplete translation status and the content's base language.

## Expected Deliverables

- Educational Content Management System.
- Content- and media-management APIs.
- Administrative pages for Packages, Courses, Lessons, and Media.
- Infrastructure ready for video uploads in the future.

## Phase Completion Criteria

Administrators must be able to create and manage the educational structure and its translations through the panel, even if the final videos are not yet available.

---

# Phase 7: Public Storefront and Multilingual Experience

## Objective

Build the public-facing part of the website for presenting and selling educational packages.

## Main Tasks

- Homepage and public website pages.
- Package listings, Categories, search, and filters.
- A details page for each Package, including its information and related Courses.
- Display prices in tomans.
- About Us, Contact Us, Terms and Conditions, and Privacy Policy pages.
- Implement language routes such as `/fa/` and `/en/`.
- Load UI translations from language message files.
- Select the language according to the priority of manual selection, user account, browser, GeoIP suggestion, and finally the default language.
- Save the language selection in a Cookie and in the user's account settings.
- Correctly support RTL and LTR.
- Configure multilingual SEO, Canonical URLs, and `hreflang` for translated pages.
- Define clear behavior for content that has no translation.

## Administration Panel Scope in This Phase

- Manage public-page content and the store's display information.
- Manage text and translations for public pages.
- Allow selected visual and content elements on the homepage to be configured.
- Manage active languages and the default language within the approved settings scope.

## Expected Deliverables

- A browsable public storefront.
- Product and Category pages.
- A working multilingual structure on the Frontend.
- Administrative tools for public content and translations.

## Phase Completion Criteria

Visitors must be able to browse the store in the active languages, find Packages, and view their details.

---

# Phase 8: User Dashboard and Learning Experience

## Objective

Build the user environment for account management, viewing purchases, and accessing educational content.

## Main Tasks

- User Dashboard.
- Display account information and allow users to edit it.
- Display orders and payment statuses.
- Display purchased Packages and active access rights.
- Display accessible Courses and Lessons.
- Create a lesson-viewing page and connect it to the appropriate player.
- Display learning progress.
- Save the user's preferred language in their account.
- Display messages and notifications related to the user's account and purchases.
- Enforce access restrictions for content that has not been purchased or has expired.

## Administration Panel Scope in This Phase

- View users' general status and educational access rights.
- View learning progress to the extent that the relevant data is recorded and access is authorized.
- Allow access rights to be corrected or granted only through authorized, recorded operations.

## Expected Deliverables

- User dashboard.
- User purchase and course pages.
- Basic lesson-viewing experience and progress tracking.

## Phase Completion Criteria

After logging in, users must be able to view and use their purchases, access rights, and authorized content.

---

# Phase 9: Shopping Cart, Orders, and Iranian Rial Payments

## Objective

Implement the complete purchasing flow, from selecting a Package to definitive payment verification and the creation of educational access.

## Main Tasks

- Implement Cart and Checkout.
- Calculate prices using integers and tomans only.
- Implement the Order and Order Items structure.
- Define order and payment statuses.
- Create a `PaymentProvider Interface`.
- Select a payment provider and integrate its real API according to that provider's official documentation.
- Create payment requests and redirect users to the payment gateway.
- Implement the Backend Callback and Verify process.
- Prevent duplicate payments and repeated Callback processing through Idempotency.
- Change an order's status to Paid only after definitive verification.
- Create an Enrollment after successful payment.
- Handle failed, cancelled, pending, and invalid Callback scenarios.
- Record transaction history and the necessary responses in a secure and auditable manner.

## Administration Panel Scope in This Phase

- Order listing, search, and filters.
- View order details and payment status.
- View transactions and verification results.
- Sales reports and CSV export.
- Limited, controlled, and audited corrective operations, with no ability to alter payment status without leaving a trace.
- Configure payment-gateway integration on the server without exposing Secrets to administrators or the browser.

## Expected Deliverables

- Complete purchasing and payment flow.
- Actual integration with the selected payment provider.
- Secure recording of orders, transactions, and Enrollments.
- Order-management panel and sales reports.

## Phase Completion Criteria

Only a payment that has been validly verified on the server may mark an order as Paid and create educational access.

---

# Phase 10: SpotPlayer Integration and Secure Content Playback

## Objective

Connect the educational access system to SpotPlayer and provide a video-viewing experience using the service's official content-protection mechanisms.

## Main Tasks

- Review SpotPlayer's official documentation and the features available in the selected subscription plan.
- Determine the official method for hosting, publishing, or delivering media to SpotPlayer.
- Keep the original video files on the project's VPS according to the storage design.
- Implement Backend communication with the official SpotPlayer API.
- Issue a License only to users with a valid Enrollment.
- Associate the License with a Package, Course, or Lesson according to the service's actual capabilities.
- Manage expiration, revocation, and access renewal where supported.
- Design a retryable Job or process for License issuance.
- Make License issuance Idempotent. Running the process again must not create unwanted licenses or duplicate access.
- Keep payment status separate from License issuance status.
- Record errors and operational responses for troubleshooting.
- Integrate the Web Player or SpotPlayer application using a method approved by the service.

## Administration Panel Scope in This Phase

- View the License status for each user or Enrollment.
- View License-issuance errors.
- Retry License issuance in a controlled manner.
- Revoke or renew access where officially supported.
- Configure SpotPlayer on the server. Secrets must not be exposed through the UI or public APIs.

## Expected Deliverables

- Operational SpotPlayer integration.
- License issuance and management process.
- Secure display of authorized content in the user dashboard.
- Administrative tools for tracking License status.

## Phase Completion Criteria

A user with valid access must be able to view content through the official SpotPlayer method, and a playback-service error must not change the status or history of a successful payment.

---

# Phase 11: Additional Features and Product Improvements

## Objective

Add features that improve the purchasing experience, learning experience, user retention, and business management.

## Features to Consider for Implementation

### Sales and Marketing

- Coupons and discounts.
- Upselling and recommendations for related Packages.
- Abandoned Cart handling and reminders for abandoned carts.
- Affiliate or referral marketing system.
- Wishlist.

### Learning Experience

- Reviews and ratings.
- Questions and Answers (Q&A).
- Support tickets.
- Quizzes and exams.
- User Notes.
- Certificates of completion.
- Educational notifications and reminders.

### Management and Analytics

- More detailed Analytics and reports.
- Dashboards for sales and learning metrics.
- Notification management.
- Custom Pages.
- Two-Factor Authentication for administrators.
- Expanded Login History and Device Management.
- More extensive website appearance settings and Dark Mode.

> This phase is intended for additional features. Not every listed item is necessarily part of the product's first release. The priority and scope of each feature must be determined according to actual needs and development time.

## Administration Panel Scope in This Phase

For each additional feature, the corresponding administrative tools will be built at the same time as the feature itself. For example, Coupon Management will be developed alongside the Coupon feature, and Review Management will be developed alongside the Reviews system.

## Expected Deliverables

- Prioritized additional features.
- Corresponding user and administrator pages and APIs.
- Related reports and administrative tools.

## Phase Completion Criteria

Each selected feature must be complete from end to end, including its user interface, Backend, database, permissions, and administration-panel functionality.

---

# Phase 12: Comprehensive Testing, Security, and Release Preparation

## Objective

Ensure the product's functional correctness, security, stability, and quality before public release.

## Main Tasks

- Unit Tests for isolated logic.
- Integration Tests for communication between modules, the database, and external services.
- End-to-End (E2E) Tests for the main user flows.
- Test registration, login, password recovery, and permissions.
- Test purchasing, Callback handling, Verify, and duplicate-payment prevention.
- Test Enrollment creation and License re-issuance or retry.
- Test multilingual support, language switching, and translation Fallbacks.
- Test RTL and LTR at different screen sizes.
- Test input validation and access control.
- Review CSRF, XSS, SQL Injection, Rate Limiting, and session management.
- Check for leakage of Secrets and sensitive information in Logs and API responses.
- Perform an actual SQLite Backup and Restore test.
- Review WAL status, Foreign Keys, and transaction behavior.
- Test failure scenarios, including payment-service or SpotPlayer outages and recovery after errors.
- Review Logging, Monitoring, and Health Checks.
- Fix design, accessibility, and user-experience issues.

## Administration Panel Scope in This Phase

- Test the Permissions for every administrative page and operation.
- Test Audit Logs and the recording of sensitive changes.
- Test reports and CSV exports.
- Test how the panel behaves when the Backend or external services return errors.

## Expected Deliverables

- Test report and list of resolved issues.
- Security review report.
- Release Candidate version.
- Documented Backup, Restore, and error-recovery procedures.

## Phase Completion Criteria

All critical project flows must have been tested, no critical issues may remain, and the data-recovery procedure must be executable.

---

# Phase 13: VPS Deployment and Production Launch

## Objective

Deploy the final version to an Ubuntu VPS and prepare the system for real-world use.

## Main Tasks

- Prepare the VPS and update the operating system.
- Configure SSH access and perform initial server hardening.
- Configure the Firewall and expose only the required ports.
- Set up Docker and Docker Compose in the Production environment.
- Configure Nginx as a Reverse Proxy.
- Connect the domain and configure DNS.
- Set up HTTPS and automatic SSL/TLS certificate renewal.
- Configure persistent SQLite and media volumes.
- Configure file access and Permissions.
- Define Production Environment variables and Secrets.
- Run Migrations and launch the final version.
- Configure scheduled Backups and backup-retention policies.
- Test Restore on a staging version before relying on the Backups.
- Configure Logging, Monitoring, Health Checks, and essential alerts.
- Prepare deployment, update, rollback, and recovery guides.
- Perform final checks of languages, payments, and SpotPlayer in the real environment.

## Administration Panel Scope in This Phase

- Configure the primary administrator account with limited and secure access.
- Review operational settings that can be controlled through the panel.
- Ensure sensitive settings are stored only in the Backend.
- Review reports, service statuses, and administrative tools in Production.

## Expected Deliverables

- Website online on the primary domain.
- Frontend and Backend running in Production.
- Database and media files on persistent storage.
- HTTPS, Backup, Logging, and Monitoring enabled.
- Operational documentation and project-maintenance procedures.

## Phase Completion Criteria

The website must be accessible through the domain over HTTPS, purchasing and educational access must work in the real environment, and documented procedures must exist for Backup, recovery, and updates.

---

## Where the Administration Panel Fits Across the Project

The administration panel is not a separate product or an independent phase at the end of the project. Each administrative capability will be developed alongside its corresponding core feature:

| Phase | Corresponding Administrative Area |
|---|---|
| Phase 1 | Definition of modules, roles, Permissions, and administrative requirements |
| Phase 2 | UI design and shared administration-panel patterns |
| Phase 3 | Basic panel Layout and routes |
| Phase 4 | Foundational APIs, system settings, and Audit Log |
| Phase 5 | Administrator login, RBAC, user management, and sessions |
| Phase 6 | Management of Packages, Courses, Lessons, Media, and content translations |
| Phase 7 | Management of public pages, languages, and store content |
| Phase 8 | Viewing users, access rights, and learning progress |
| Phase 9 | Management of orders, payments, and sales reports |
| Phase 10 | Management of Licenses and SpotPlayer errors |
| Phase 11 | Administrative panel for each additional feature, developed alongside that feature |
| Phase 12 | Testing of access rights, reports, Audit Log, and panel behavior |
| Phase 13 | Operational settings and administration-panel review in Production |

---

## Items That Still Need to Be Finalized at the Appropriate Time

These items do not prevent the initial architecture from being designed, but they must be clarified before the relevant component is implemented or released:

1. **Final language list:** The target is 8 languages. Persian, English, German, Arabic, Turkish, French, Russian, and Spanish are currently the preliminary proposed list.
2. **Payment provider:** The service must be selected, along with its official API documentation.
3. **SpotPlayer plan and exact integration method:** The official media-hosting/publishing method and API capabilities must be reviewed according to the actual subscription plan.
4. **Phase 11 features:** It must be decided which additional features are essential for the first release and which should be moved to later versions.
5. **Base-language and content-translation policy:** It must be determined which language should be used as the Fallback when a Package or Lesson has no translation.

---

## Overall Implementation Sequence at a Glance

1. Requirements analysis, architecture, and database design
2. UI/UX design and Design System
3. Development environment setup and initial infrastructure
4. Backend core and Database
5. Authentication and access control
6. Content management and media infrastructure
7. Public storefront and multilingual support
8. User dashboard and learning experience
9. Shopping cart, orders, and payments
10. SpotPlayer integration
11. Additional features
12. Comprehensive testing, security, and release preparation
13. VPS deployment and Production launch

**Reminder:** There is no Phase 0 in this roadmap. The administration panel will be developed throughout all relevant phases, and multilingual support will be incorporated into the system design starting from the architecture phase.
