# Offline Readiness Report

Date: 2026-12-05

## Overall result

The Node development environment is offline-ready for the currently implemented project. Both lockfiles reinstall from the local npm cache with no network. The production workspace completed native lifecycle scripts; the preview site completed but npm warned that six native scripts are not covered by its allowlist. The complete product lifecycle is not fully offline-ready because future phases depend on undecided payment/SpotPlayer/email providers, deployment registries, TLS/DNS, and potentially external media or notification services.

## Verified resources

| Area | Result | Evidence |
| --- | --- | --- |
| Production npm graph | Ready | 600 lockfile records; offline `npm ci` passed with scripts |
| Preview-site npm graph | Ready with warning | 652 lockfile records; offline `npm ci` passed, but npm warned that six native preview scripts are not covered by the repository allowlist |
| API build/runtime | Verified | Current workspace typecheck passes; all 14 API tests pass; production build artifacts are present |
| SQLite/Prisma | Ready for current code | Migration, integrity, transaction, backup/restore checks passed |
| Documentation/source manifests | Ready | Copied into kit and checksummed |
| Docker image cache | Not ready | Docker Hub returned HTTP 403; public ECR mirror timed out |
| Official web references | Not cached | HTTPS downloads failed with Windows Schannel credential errors |
| AI model files | Not applicable | No AI model feature exists in the current repository |

## Storage

The kit is 454.43 MB (2,272 files; 476,509,098 bytes) after caching npm packages, source manifests, project documentation, and reports. Regenerate the inventory with `scripts/inventory-offline.ps1` after future additions. Docker images, if later downloaded, should be reported separately because compressed and extracted sizes differ.

## Phase readiness

| Phase | Offline readiness |
| --- | --- |
| 1 Architecture | Ready; roadmap and design docs copied |
| 2 UI/UX | Ready for local production workspace and nested preview site |
| 3 Infrastructure | Partially ready; Docker base images still need registry access |
| 4 Database/backend core | Ready for local Node/SQLite work; container execution still needs images |
| 5 Authentication | Ready for local development; PBKDF2/JWT verification, recovery, sessions, RBAC, and admin controls are implemented and tested |
| 6 Content/media | Ready for local development; catalog/translations/publishing/media APIs and validated local storage are implemented |
| 7 Storefront/localization | Partially ready; final locale policy and translation package/content remain |
| 8 Dashboard/learning | Not complete; player and learning APIs remain |
| 9 Payments | Not offline-operable against a real provider until official provider/API/credentials are selected |
| 10 SpotPlayer | Not offline-operable against SpotPlayer until official plan/API/credentials are selected |
| 11 Additional features | Scope-dependent; no unnecessary packages downloaded |
| 12 Testing/security/release | Local tests can run offline; external scanners and CI images need separate caches |
| 13 Deployment | Not fully offline; VPS, DNS, TLS, registry, SMTP, and backup destination are external |

## Important limitation

Do not claim the entire product is offline-ready. The verified claim is narrower: current Node/SQLite development and both lockfile installations work offline from this kit. Docker and external service integrations require additional resources when registry/provider access is available.

## Current working-tree verification note

The current working tree was rechecked after the cache tests. Workspace typecheck, production API/web builds, and all 14 API tests pass. The live development database has all three migrations deployed and passes SQLite integrity, foreign-key, WAL, and readiness checks. Docker images, external email delivery, virus scanning, FFmpeg processing, payment providers, SpotPlayer, VPS, DNS, TLS, and hosted storage remain external requirements.
