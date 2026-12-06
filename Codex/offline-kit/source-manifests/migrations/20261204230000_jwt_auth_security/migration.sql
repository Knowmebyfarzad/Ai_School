-- Replace legacy opaque session credentials with JWT refresh-token metadata.
-- Existing opaque sessions are revoked so they cannot bypass the new bearer-token validator.
ALTER TABLE "sessions" ADD COLUMN "refresh_jti" TEXT;

UPDATE "sessions"
SET "revoked_at" = COALESCE("revoked_at", CURRENT_TIMESTAMP),
    "revoke_reason" = COALESCE("revoke_reason", 'JWT_AUTH_MIGRATION');

CREATE UNIQUE INDEX "sessions_refresh_jti_key" ON "sessions"("refresh_jti");
