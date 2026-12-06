# Infrastructure Foundation

## Local production-shaped run

1. Copy `.env.example` to `.env`, generate distinct values for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` with a cryptographically secure generator, and set the production `APP_ORIGIN` to the HTTPS deployment origin.
2. Run `docker compose up --build`.
3. Open `http://localhost:8080`.
4. Check `http://localhost:8080/health/live`.

Before the first application start, apply database migrations:

```text
docker compose run --rm migrate
```

For local development from the repository root:

```text
npm run db:deploy -w @ai-school/api
npm run db:seed -w @ai-school/api
```

For source-mounted development, use both Compose files:

```text
docker compose -f compose.yaml -f compose.dev.yaml up --build
```

## Persistent data

- `sqlite_data`: the single local SQLite database file
- `media_data`: private original media files
- `backup_data`: SQLite-safe backup output

Only the API service mounts these volumes. The web and Nginx services cannot read database or private media files.

## Production notes

- TLS, the real domain, certificate renewal, firewall rules, and off-host backup replication belong to Phase 13.
- Secrets must be injected by the deployment environment and must not be added to `.env.example` with real values.
- The API remains a single writer. Do not scale it horizontally while SQLite is the primary database.
- SQLite startup verifies `foreign_keys=ON`, WAL mode, and the configured busy timeout. Readiness fails if these safeguards are unavailable.
- Create a consistent online backup with `npm run db:backup -w @ai-school/api`.
- Restore is deliberately offline: stop the API, then run `npm run db:restore -w @ai-school/api -- <backup.db> --confirm-offline`. The command retains the previous database as a timestamped safety copy.
- Nginx forwards correlation IDs and proxy headers. The application must keep sensitive fields out of structured logs.
