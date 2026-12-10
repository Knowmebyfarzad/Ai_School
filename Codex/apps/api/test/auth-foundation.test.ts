import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { after, before, test } from "node:test";
import Database from "better-sqlite3";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { AuthService } from "../src/auth/auth.service.js";
import type { DatabaseService } from "../src/database/database.service.js";
import { applyMigrations } from "./migration-helper.js";

let directory: string;
let database: PrismaClient;
let auth: AuthService;

before(async () => {
  directory = await mkdtemp(join(tmpdir(), "ai-school-auth-"));
  const path = join(directory, "test.db");
  const sqlite = new Database(path);
  sqlite.pragma("foreign_keys = ON");
  applyMigrations(sqlite);
  sqlite.close();
  process.env.DATABASE_URL = `file:${path}`;
  database = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: `file:${path}` }) });
  await database.$connect();
  auth = new AuthService(database as unknown as DatabaseService);
});

after(async () => {
  await database.$disconnect();
  await rm(directory, { recursive: true, force: true });
});

test("registration stores PBKDF2 and verification is required before JWT login", async () => {
  const requestId = "auth-test-register";
  const created = await auth.register({ email: "  User@Example.com ", password: "A-strong-password-123", displayName: "User" }, requestId);
  assert.equal(created.email, "User@Example.com");
  assert.equal("passwordHash" in created, false);
  const storedPassword = (await database.user.findUnique({ where: { emailNormalized: "user@example.com" } }))?.passwordHash;
  assert.match(storedPassword ?? "", /^pbkdf2_sha256\$600000\$/);
  await assert.rejects(() => auth.login({ email: "USER@example.com", password: "A-strong-password-123" }, "auth-test-unverified"), /Invalid email or password/);
  await auth.verifyEmail(created.verificationToken, "auth-test-verify");

  const login = await auth.login({ email: "USER@example.com", password: "A-strong-password-123" }, "auth-test-login");
  assert.ok(login.accessToken.split(".").length === 3);
  assert.ok(login.refreshToken.split(".").length === 3);
  assert.equal("passwordHash" in login.user, false);
  assert.equal(await database.session.count(), 1);
  const storedHash = (await database.session.findFirst())?.refreshTokenHash;
  assert.equal(storedHash?.length, 64);
  assert.notEqual(storedHash, login.refreshToken);
  assert.ok((await database.session.findFirst())?.refreshJti);
});

test("JWT authentication honors RBAC state and logout revokes the session", async () => {
  const login = await auth.login({ email: "user@example.com", password: "A-strong-password-123" }, "auth-test-login-2");
  const request = { header: (name: string) => name === "authorization" ? `Bearer ${login.accessToken}` : undefined } as never;
  const authenticated = await auth.authenticate(request);
  assert.deepEqual(authenticated.roles, []);
  assert.deepEqual(authenticated.permissions, []);
  await auth.logout(authenticated.sessionId, "auth-test-logout");
  await assert.rejects(() => auth.authenticate(request), /Authentication is required/);
});

test("refresh rotates the refresh JWT and rejects reuse of the previous token", async () => {
  const login = await auth.login({ email: "user@example.com", password: "A-strong-password-123" }, "auth-test-login-3");
  const csrf = "test-csrf-token";
  const request = { header: (name: string) => {
    if (name === "cookie") return `ai_school_refresh=${encodeURIComponent(login.refreshToken)}; ai_school_csrf=${csrf}`;
    if (name === "x-csrf-token") return csrf;
    return undefined;
  } } as never;
  const refreshed = await auth.refresh(request, "auth-test-refresh");
  assert.notEqual(refreshed.refreshToken, login.refreshToken);
  assert.notEqual(refreshed.accessToken, login.accessToken);
  const graceReplay = await auth.refresh(request, "auth-test-refresh-grace");
  assert.equal(graceReplay.refreshToken, refreshed.refreshToken);
  await database.session.update({ where: { id: login.sessionId }, data: { refreshGraceUntil: new Date(Date.now() - 1) } });
  await assert.rejects(() => auth.refresh(request, "auth-test-reuse"), /Authentication is required/);
  const session = await database.session.findUnique({ where: { id: login.sessionId } });
  assert.equal(session?.revokeReason, "REFRESH_TOKEN_REUSE");
});

test("password recovery, password change, and session management revoke credentials", async () => {
  const requested = await auth.requestPasswordReset("user@example.com", "auth-test-recovery");
  assert.ok(requested.recoveryToken);
  await auth.resetPassword(requested.recoveryToken, "A-new-password-456", "auth-test-reset");
  await assert.rejects(() => auth.login({ email: "user@example.com", password: "A-strong-password-123" }, "auth-test-old-password"), /Invalid email or password/);
  const login = await auth.login({ email: "user@example.com", password: "A-new-password-456" }, "auth-test-new-login");
  const sessions = await auth.listOwnSessions((await database.user.findUniqueOrThrow({ where: { emailNormalized: "user@example.com" } })).id);
  assert.ok(sessions.length >= 1);
  await auth.revokeOwnSession(login.user.id, login.sessionId, "auth-test-session-revoke");
  await assert.rejects(() => auth.authenticate({ header: (name: string) => name === "authorization" ? `Bearer ${login.accessToken}` : undefined } as never), /Authentication is required/);
});
