# Phase 6 Content Management, Courses, and Media Infrastructure

Status: complete — catalog/media APIs, translations, publishing states, and upload infrastructure implemented and tested.

## Delivered

- Package, Course, Lesson, and MediaAsset management APIs with controlled create, edit, publish, inactive, archive, and delete behavior.
- Category hierarchy and package/category/course ordering management.
- Base-locale requirements, duplicate-locale protection, locale existence validation, and public translation fallback to requested locale, base locale, then first available translation.
- Package/course/lesson/category translation management with safe nested updates.
- Multipart media uploads with configured MIME allowlist, byte-size limit, signature checks for images/PDF, generated storage keys, path-traversal protection, SHA-256 checksums, and database metadata.
- Lesson/media attachment ordering and purpose metadata.
- Protected administrator catalog routes and a public published-package read endpoint.
- Optional media processing metadata is recorded without requiring final educational recordings or FFmpeg during this phase.
- Connected administration workspace actions for package creation/publication, course and lesson creation, category creation, and media upload/checksum display.

## API areas

- `GET /api/v1/catalog/packages?locale=en` — published public catalog with fallback translations.
- `/api/v1/admin/catalog/packages` — package CRUD and publication lifecycle.
- `/api/v1/admin/catalog/courses` and `/courses/:id/lessons` — course/lesson CRUD and lifecycle.
- `/api/v1/admin/catalog/categories` — category hierarchy and translations.
- `/api/v1/admin/catalog/media` — upload, inspect, download, and attach media assets.

## Acceptance evidence

- Catalog integration tests create translated categories, courses, lessons, and packages; publish a package; verify Persian and fallback locale behavior; upload and hash a PNG; attach it to a lesson; and reject an invalid file signature.
- API typecheck and production builds pass. Runtime startup resolves Auth and Catalog module dependencies, readiness checks the SQLite safeguards, and protected catalog routes enforce authentication/RBAC.
- Final video recordings, FFmpeg processing, external storage, virus scanning, and CDN delivery remain deployment/provider decisions for later phases; the local storage boundary and metadata contract are ready.
