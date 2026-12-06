# AI School Offline Kit

This kit contains the reproducible resources that were successfully prepared on 2026-12-04.

Contents:

- `npm-cache/`: content-addressed npm cache for the production workspace and nested preview site.
- `source-manifests/`: copied package locks, package manifests, Dockerfiles, Compose files, and environment template.
- `docs/project-roadmap/`: the canonical roadmap supplied for this project.
- `docs/project-docs/`: architecture, UI, infrastructure, Phase 4, and Phase 5 documentation.
- `scripts/`: offline installation, verification, checksum, and inventory helpers.
- `SHA256_MANIFEST.txt`: generated integrity list for this kit.

The cache was tested with `npm ci --offline` for both Node dependency graphs. The production workspace completed lifecycle scripts; the preview site completed with npm warnings for six scripts not covered by its allowlist. Docker images and live external documentation could not be downloaded because the available registries/HTTPS endpoints rejected or timed out from this environment; this is recorded in `OFFLINE_READINESS_REPORT.md`.
