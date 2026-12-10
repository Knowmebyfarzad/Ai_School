ALTER TABLE "sessions" ADD COLUMN "previous_token_hash" TEXT;
ALTER TABLE "sessions" ADD COLUMN "previous_refresh_jti" TEXT;
ALTER TABLE "sessions" ADD COLUMN "refresh_grace_until" DATETIME;

CREATE UNIQUE INDEX "sessions_previous_token_hash_key" ON "sessions"("previous_token_hash");
CREATE UNIQUE INDEX "sessions_previous_refresh_jti_key" ON "sessions"("previous_refresh_jti");
