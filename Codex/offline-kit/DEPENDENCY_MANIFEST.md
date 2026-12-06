# Dependency Manifest

Generated from the checked-in lockfiles on 2026-12-05.

## Runtime and package managers

| Resource | Version/constraint | Status |
| --- | --- | --- |
| Node.js | local `v24.20.0`; project requires `>=22` | verified |
| npm | local `11.19.0` | verified |
| SQLite | SQLite through `better-sqlite3` | verified by API readiness |
| Prisma | `7.10.1` | cached and offline-install verified |
| Docker | local CLI `29.7.2` | installed; registry image pull blocked |

## Production workspace direct dependencies

| Package | Version | Purpose |
| --- | --- | --- |
| `@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express` | `11.2.12` | API framework |
| `@prisma/client`, `@prisma/adapter-better-sqlite3` | `7.10.1` | ORM and SQLite adapter |
| `better-sqlite3` | `12.11.1` | SQLite driver |
| `class-transformer`, `class-validator` | `0.5.1`, `0.14.2` | request validation |
| `reflect-metadata`, `rxjs` | `0.2.2`, `7.8.2` | Nest runtime |
| `next` | `16.4.6` | frontend framework |
| `react`, `react-dom` | `19.3.1` | frontend runtime |
| `@tailwindcss/postcss`, `tailwindcss` | `4.3.5` | frontend styling |

Development tooling is fully pinned in `source-manifests/root/package-lock.json` and the API/web manifests, including Nest CLI, Prisma CLI, TypeScript, tsx, React types, and Node types.

## Nested preview-site direct dependencies

`source-manifests/website/package-lock.json` pins the separate Phase 2 preview site, including React `19.2.6`, Drizzle ORM `0.45.2`, Vite `8.0.13`, Vinext `1.0.0-beta.2`, Wrangler `4.92.0`, Tailwind `4.2.1`, ESLint, TypeScript, Cloudflare tooling, and their transitive dependencies.

## Transitive dependency coverage

- Production lockfile entries: 600 package records.
- Preview-site lockfile entries: 652 package records.
- All resolved packages required by both lockfiles were fetched into `npm-cache` and reinstalled successfully with `npm ci --offline`.
- Native lifecycle packages include better-sqlite3, Prisma engines, esbuild, and preview-site native tooling. Password hashing uses Node's built-in PBKDF2-HMAC-SHA256 implementation, and the production workspace offline install with scripts enabled passed on this Windows host.

## Database, assets, and AI resources

- Database engine: SQLite only; no PostgreSQL/MySQL/Redis dependency is present.
- Drivers/extensions: better-sqlite3 and Prisma adapter; WAL, foreign keys, busy timeout are application-configured.
- Python: no `requirements.txt`, `pyproject.toml`, Pipfile, notebooks, or Python source was found.
- AI models/tokenizers/embeddings: none are currently used or present. Do not download a model until a concrete AI feature and model license are approved.
- Fonts/icons/assets: no external font package is declared. The preview site contains only local SVG starter assets; no media/video files are present.

## Future-phase dependency requirements

These are roadmap requirements, not downloaded packages because their final provider or implementation is intentionally undecided:

- Phase 5: email delivery remains external; PBKDF2-HMAC-SHA256, verification/recovery token workflows, rate limiting, JWT refresh rotation, CSRF controls, sessions, and RBAC administration are implemented in the API.
- Phase 6: secure upload handling, checksums, media storage metadata, translations, publishing, and catalog administration are implemented; optional FFmpeg and file scanning remain external choices.
- Phase 7: final locale set, likely `next-intl`, SEO/canonical/hreflang implementation, and translation content.
- Phase 8: learning-player integration and progress APIs.
- Phase 9: selected Iranian payment provider documentation/credentials and adapter tests; no provider was fabricated.
- Phase 10: official SpotPlayer plan/API and playback integration; no unofficial SDK was downloaded.
- Phase 11: product-specific analytics, search, notifications, or coupons only after scope approval.
- Phase 12: browser/security/load tools such as Playwright, OWASP ZAP, and k6 if selected.
- Phase 13: Ubuntu VPS, Docker Engine/Compose, Nginx, TLS/Certbot, DNS, SMTP, and backup storage.
