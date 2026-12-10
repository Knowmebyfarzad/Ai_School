import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { after, before, test } from "node:test";
import Database from "better-sqlite3";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client.js";
import type { DatabaseService } from "../src/database/database.service.js";
import { AuditService } from "../src/audit/audit.service.js";
import { CatalogService } from "../src/catalog/catalog.service.js";
import { LearningService } from "../src/learning/learning.service.js";
import { OfflineSpotPlayerProvider } from "../src/spotplayer/offline-spotplayer.provider.js";
import { SpotPlayerService } from "../src/spotplayer/spotplayer.service.js";
import { hashPassword } from "../src/auth/password-hasher.js";
import { applyMigrations } from "./migration-helper.js";

let directory: string;
let database: PrismaClient;
let spotPlayer: SpotPlayerService;
let learning: LearningService;
let actorId: string;
let learnerId: string;
let packageId: string;
let lessonId: string;
let enrollmentId: string;

before(async () => {
  directory = await mkdtemp(join(tmpdir(), "ai-school-spotplayer-"));
  const path = join(directory, "test.db");
  const sqlite = new Database(path);
  sqlite.pragma("foreign_keys = ON");
  applyMigrations(sqlite);
  sqlite.close();
  process.env.DATABASE_URL = `file:${path}`;
  database = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: `file:${path}` }) });
  await database.$connect();
  await database.locale.create({ data: { code: "en", displayName: "English", nativeName: "English", direction: "LTR", isEnabled: true, isDefault: true } });
  const [actor, learner] = await Promise.all([
    database.user.create({ data: { emailNormalized: "spotplayer-admin@example.com", emailDisplay: "spotplayer-admin@example.com", passwordHash: await hashPassword("A-long-test-password-123"), status: "ACTIVE", emailVerifiedAt: new Date() } }),
    database.user.create({ data: { emailNormalized: "spotplayer-learner@example.com", emailDisplay: "spotplayer-learner@example.com", passwordHash: await hashPassword("A-long-test-password-123"), status: "ACTIVE", emailVerifiedAt: new Date() } }),
  ]);
  actorId = actor.id;
  learnerId = learner.id;
  const audit = new AuditService(database as unknown as DatabaseService);
  const catalog = new CatalogService(database as unknown as DatabaseService, audit);
  spotPlayer = new SpotPlayerService(database as unknown as DatabaseService, audit, new OfflineSpotPlayerProvider());
  learning = new LearningService(database as unknown as DatabaseService, audit, spotPlayer);
  const course = await catalog.createCourse({ slug: "secure-course", baseLocale: "en", translations: [{ localeCode: "en", title: "Secure Course", description: "Playback" }] }, actorId, "spot-course");
  const lesson = await catalog.createLesson(course.id, { slug: "secure-lesson", baseLocale: "en", sortOrder: 0, durationSeconds: 100, translations: [{ localeCode: "en", title: "Secure Lesson", description: "Playback" }] }, actorId, "spot-lesson");
  await catalog.setCourseStatus(course.id, "PUBLISHED", actorId, "spot-course-publish");
  await catalog.setLessonStatus(lesson.id, "PUBLISHED", actorId, "spot-lesson-publish");
  const item = await catalog.createPackage({ slug: "secure-package", baseLocale: "en", priceToman: 50000, categoryIds: [], courseIds: [course.id], translations: [{ localeCode: "en", title: "Secure Package", description: "Playback" }] }, actorId, "spot-package");
  await catalog.setPackageStatus(item.id, "PUBLISHED", actorId, "spot-package-publish");
  packageId = item.id;
  lessonId = lesson.id;
  const enrollment = await database.enrollment.create({ data: { userId: learnerId, packageId, sourceType: "PAYMENT", status: "ACTIVE" } });
  enrollmentId = enrollment.id;
});

after(async () => {
  await database.$disconnect();
  await rm(directory, { recursive: true, force: true });
});

test("license issuance is lesson-scoped, queued once, and playback never exposes storage keys", async () => {
  const first = await spotPlayer.requestLicense(enrollmentId, { scopeType: "LESSON", scopedEntityId: lessonId }, actorId, "spot-queue-1");
  const second = await spotPlayer.requestLicense(enrollmentId, { scopeType: "LESSON", scopedEntityId: lessonId }, actorId, "spot-queue-2");
  assert.equal(first.license.id, second.license.id);
  assert.equal(await database.licenseJob.count({ where: { licenseId: first.license.id } }), 1);
  const issued = await spotPlayer.processJob(first.job!.id);
  assert.equal(issued.processed, true);
  assert.equal((await database.spotPlayerLicense.findUniqueOrThrow({ where: { id: first.license.id } })).status, "ACTIVE");
  const replay = await spotPlayer.processJob(first.job!.id);
  assert.equal(replay.processed, false);

  const playback = await learning.playbackAccess(learnerId, lessonId, "en");
  assert.equal(playback.playback.available, true);
  assert.equal(playback.playback.provider, "offline");
  assert.match(playback.playback.playerToken, /^offline\./);
  assert.equal(JSON.stringify(playback).includes("storageKey"), false);
  assert.equal(JSON.stringify(playback).includes("checksumSha256"), false);
});

test("revoke and renewal are controlled and do not alter enrollment or payment state", async () => {
  const license = await database.spotPlayerLicense.findFirstOrThrow({ where: { enrollmentId, scopeType: "LESSON" } });
  await spotPlayer.revokeLicense(license.id, actorId, "spot-revoke");
  assert.equal((await database.spotPlayerLicense.findUniqueOrThrow({ where: { id: license.id } })).status, "REVOKED");
  await assert.rejects(() => learning.playbackAccess(learnerId, lessonId), /revoked/);
  const renewed = await spotPlayer.renewLicense(license.id, { expiresAt: new Date(Date.now() + 60_000).toISOString() }, actorId, "spot-renew");
  assert.equal(renewed.license.status, "ACTIVE");
  assert.equal((await database.enrollment.findUniqueOrThrow({ where: { id: enrollmentId } })).status, "ACTIVE");
  assert.equal(await database.paymentTransaction.count(), 0);
});

test("expired enrollment fails issuance without changing payment records", async () => {
  const expired = await database.enrollment.create({ data: { userId: learnerId, packageId, sourceType: "ADMIN_GRANT", status: "ACTIVE", expiresAt: new Date(Date.now() - 10_000) } });
  await assert.rejects(() => spotPlayer.requestLicense(expired.id, { scopeType: "PACKAGE" }), /not active/);
  assert.equal(await database.paymentTransaction.count(), 0);
});
