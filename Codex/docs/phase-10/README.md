# Phase 10 — SpotPlayer integration boundary and secure playback

## Implemented

- Added a provider interface for license issuance, revocation, renewal, and playback-session creation.
- Added an offline/test adapter that issues deterministic opaque identifiers and signed playback tokens. It fails closed in production.
- Added lesson-scoped license records tied to an active enrollment.
- Added idempotent issuance queueing: repeated requests reuse the same open job and do not create duplicate license rows.
- Added retryable job processing with attempt limits, exponential backoff, worker claiming, error codes, and persisted operational status.
- Added controlled admin operations:
  - `GET /api/v1/admin/spotplayer/provider`
  - `GET /api/v1/admin/spotplayer/licenses`
  - `GET /api/v1/admin/spotplayer/licenses/:id`
  - `POST /api/v1/admin/spotplayer/licenses/:id/retry`
  - `POST /api/v1/admin/spotplayer/licenses/:id/revoke`
  - `POST /api/v1/admin/spotplayer/licenses/:id/renew`
  - `POST /api/v1/admin/spotplayer/jobs/process`
- Connected authenticated lesson playback to the license boundary. A user must have an active enrollment and published lesson; no storage key, checksum, or original media path is returned.
- Playback failure is isolated from payment state. A payment remains successful even if license issuance is pending or fails.
- Added audit events for queue, retry, revoke, and renewal actions.

## Verification

- `npm run typecheck`: passed (API and web workspaces).
- API tests: 24 passed, 0 failed.
- Phase 10 tests cover idempotency, issuance, secure playback, revoke/renew, expiry, and payment isolation.

## Production limitation

The official SpotPlayer plan, API contract, hosting/publishing method, and credentials have not yet been selected. Therefore the repository contains a safe offline adapter and a provider boundary, not a claim of live SpotPlayer production integration. Before production, implement the selected official adapter behind `SpotPlayerProvider` and configure:

- `SPOTPLAYER_PROVIDER_CODE` (must not be `offline`)
- `SPOTPLAYER_API_BASE_URL`
- `SPOTPLAYER_API_KEY`
- `SPOTPLAYER_WEBHOOK_SECRET`

The provider status endpoint reports whether the API URL and credentials are configured. Production must reject the offline adapter by design.

## Worker operation

The current controlled worker entry point is the admin job endpoint. A deployment may call it from a protected scheduler, or a dedicated worker process can invoke `SpotPlayerService.processNextJobs(limit)`. The database job state is the source of truth for retry and recovery.

## Next phase readiness

Backend work is ready for the next phase: select the official SpotPlayer plan, map its API/webhook semantics to `SpotPlayerProvider`, add contract tests with provider fixtures, and perform a staging playback test. UI work remains intentionally out of scope.
