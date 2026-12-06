# Offline Installation Guide

## Prerequisites

- Windows or Linux with Node.js 22+ and npm 11-compatible behavior.
- The repository checkout and this `offline-kit/` directory.
- For Docker deployment, Docker Engine/Compose and separately cached images.

## Production workspace

From the project root, run:

```powershell
Set-Location F:\Ai_School\Codex
npm ci --offline --cache .\offline-kit\npm-cache
npm run typecheck
npm test
npm run build
```

Before a production-shaped run, set distinct 32-byte-plus `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` values and an HTTPS `APP_ORIGIN`; empty values in `.env.example` are intentional fail-closed placeholders.

`npm ci` recreates `node_modules` from the lockfile. It does not delete source files or the SQLite database, but local uncommitted generated output may be recreated.

## Preview site

```powershell
Set-Location F:\Ai_School\Codex\website
npm ci --offline --cache ..\offline-kit\npm-cache
npm test
```

## Database

Use the checked-in migration and existing scripts; no network is required:

```powershell
Set-Location F:\Ai_School\Codex
npm run db:status -w @ai-school/api
npm run db:backup -w @ai-school/api
```

The SQLite file is local and intentionally not included in Git or the kit. Restore only while the API is stopped, using the documented offline restore command in `infrastructure/README.md`.

## Docker images

If image archives exist under `offline-kit/docker/`, load them before Compose:

```powershell
Get-ChildItem .\offline-kit\docker\*.tar | ForEach-Object { docker load -i $_.FullName }
docker compose --env-file .env config --quiet
docker compose --profile tools run --rm migrate
docker compose up -d api web nginx
```

This kit currently has no Docker archives because both Docker Hub and the public ECR mirror were unavailable during preparation. Run `scripts/cache-docker-images.ps1` when registry access works.

## Integrity

Run `scripts/verify-offline.ps1`. It checks every entry in `SHA256_MANIFEST.txt`; regenerate it with `scripts/generate-sha256.ps1` only after intentional kit changes.
