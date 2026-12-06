# Remaining Requirements and Offline Limits

## Must be obtained later from approved sources

- Docker `node:24-alpine` and `nginx:1.28-alpine` images, then archive with Docker save.
- Official payment-provider API documentation, sandbox credentials, and callback test data.
- Official SpotPlayer subscription/API documentation, credentials, and playback test material.
- Email delivery provider configuration for verification and password recovery.
- Production domain, DNS, TLS certificate/ACME access, and VPS credentials.
- Final eight-locale decision and translated content.
- Original educational media, media retention policy, and optional FFmpeg binary if required.

## Remaining implementation work by roadmap phase

- Phase 5: user and administrator authentication workspaces are complete; a shared/distributed rate limiter and production email provider remain for later hardening/deployment.
- Phase 6: the backend catalog/media foundation and local administrator workspace are complete; optional FFmpeg processing, virus scanning, external storage/CDN, and final content entry remain product/deployment work.
- Phase 7: public catalog APIs/pages, locale routing, SEO, fallback behavior, and final translations.
- Phase 8: dashboard, enrollment access, learning progress, and player boundary.
- Phase 9: cart/order/payment adapter and reconciliation using the selected provider.
- Phase 10: SpotPlayer license jobs and secure playback integration using official methods only.
- Phase 11: approve and implement optional product features individually.
- Phase 12: full security, browser, load, recovery, and release testing.
- Phase 13: VPS deployment, backup scheduling, monitoring, TLS, and launch runbook.

## Current external-service behavior

Local architecture, SQLite, tests, builds, and authentication foundation can work offline. Real payment verification, SpotPlayer licensing, email delivery, DNS/TLS issuance, cloud deployment, registry image pulls, and any future hosted analytics cannot.

## Current code gate

The current source passes workspace typechecking, production builds, and the 14-test API suite. The development database has the JWT and Phase 5/6 completion migrations deployed and verified. Do not treat Docker, provider integrations, or production deployment as offline-capable without their external artifacts and credentials.
