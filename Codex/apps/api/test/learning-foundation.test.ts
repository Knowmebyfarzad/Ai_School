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
import { AuthService } from "../src/auth/auth.service.js";
import { hashPassword } from "../src/auth/password-hasher.js";
import { applyMigrations } from "./migration-helper.js";

let directory: string;
let database: PrismaClient;
let catalog: CatalogService;
let learning: LearningService;
let auth: AuthService;
let actorId: string;
let learnerId: string;
let otherUserId: string;
let packageId: string;
let lessonId: string;

before(async () => {
  directory = await mkdtemp(join(tmpdir(), "ai-school-learning-"));
  const path = join(directory, "test.db");
  const sqlite = new Database(path);
  sqlite.pragma("foreign_keys = ON");
  applyMigrations(sqlite);
  sqlite.close();
  database = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: `file:${path}` }) });
  await database.$connect();
  await database.locale.createMany({ data: [
    { code: "en", displayName: "English", nativeName: "English", direction: "LTR", isEnabled: true, isDefault: true },
    { code: "fa", displayName: "Persian", nativeName: "فارسی", direction: "RTL", isEnabled: true, isDefault: false },
  ] });
  const [actor, learner, other] = await Promise.all([
    database.user.create({ data: { emailNormalized: "learning-admin@example.com", emailDisplay: "learning-admin@example.com", passwordHash: await hashPassword("A-long-test-password-123"), status: "ACTIVE", emailVerifiedAt: new Date() } }),
    database.user.create({ data: { emailNormalized: "learning-user@example.com", emailDisplay: "learning-user@example.com", passwordHash: await hashPassword("A-long-test-password-123"), status: "ACTIVE", emailVerifiedAt: new Date() } }),
    database.user.create({ data: { emailNormalized: "learning-other@example.com", emailDisplay: "learning-other@example.com", passwordHash: await hashPassword("A-long-test-password-123"), status: "ACTIVE", emailVerifiedAt: new Date() } }),
  ]);
  actorId = actor.id;
  learnerId = learner.id;
  otherUserId = other.id;
  const audit = new AuditService(database as unknown as DatabaseService);
  catalog = new CatalogService(database as unknown as DatabaseService, audit);
  learning = new LearningService(database as unknown as DatabaseService, audit);
  auth = new AuthService(database as unknown as DatabaseService);
  const course = await catalog.createCourse({ slug: "learning-python", baseLocale: "en", translations: [{ localeCode: "en", title: "Learning Python", description: "Learn Python" }, { localeCode: "fa", title: "یادگیری پایتون" }] }, actorId, "learning-course");
  const lesson = await catalog.createLesson(course.id, { slug: "first-lesson", baseLocale: "en", sortOrder: 0, durationSeconds: 120, translations: [{ localeCode: "en", title: "First lesson", description: "Start" }, { localeCode: "fa", title: "درس اول" }] }, actorId, "learning-lesson");
  await catalog.setCourseStatus(course.id, "PUBLISHED", actorId, "learning-course-publish");
  await catalog.setLessonStatus(lesson.id, "PUBLISHED", actorId, "learning-lesson-publish");
  const item = await catalog.createPackage({ slug: "learning-package", baseLocale: "en", priceToman: 50000, categoryIds: [], courseIds: [course.id], translations: [{ localeCode: "en", title: "Learning package", description: "A learning package" }, { localeCode: "fa", title: "بسته یادگیری" }] }, actorId, "learning-package");
  await catalog.setPackageStatus(item.id, "PUBLISHED", actorId, "learning-package-publish");
  packageId = item.id;
  lessonId = lesson.id;
  await database.enrollment.create({ data: { userId: learnerId, packageId, sourceType: "PAYMENT", status: "ACTIVE" } });
});

after(async () => {
  await database.$disconnect();
  await rm(directory, { recursive: true, force: true });
});

test("enrollment-gated learning data and progress are safe and localized", async () => {
  const updatedProfile = await auth.updateProfile(learnerId, { displayName: "Learning Student", preferredLocaleCode: "fa" }, "learning-profile");
  assert.equal(updatedProfile.displayName, "Learning Student");
  assert.equal(updatedProfile.preferredLocaleCode, "fa");
  await assert.rejects(() => auth.updateProfile(learnerId, { preferredLocaleCode: "de" }, "learning-profile-invalid"), /language/);
  const dashboard = await learning.dashboard(learnerId, "fa");
  assert.equal(dashboard.profile.id, learnerId);
  assert.equal(dashboard.locale, "fa");
  assert.equal(dashboard.counts.activeEnrollments, 1);
  assert.equal(dashboard.enrollments[0]?.title, "بسته یادگیری");

  const accessible = await learning.getPackage(learnerId, packageId, "fa");
  assert.equal(accessible.courses[0]?.lessons[0]?.title, "درس اول");
  assert.equal(accessible.progress.percent, 0);

  await assert.rejects(() => learning.getLesson(otherUserId, lessonId), /Learning resource not found/);
  const saved = await learning.saveProgress(learnerId, lessonId, { positionSeconds: 45 });
  assert.equal(saved.positionSeconds, 45);
  assert.equal(saved.completed, false);
  const complete = await learning.saveProgress(learnerId, lessonId, { positionSeconds: 120, completed: true });
  assert.equal(complete.completed, true);
  const clamped = await learning.saveProgress(learnerId, lessonId, { positionSeconds: 121 });
  assert.equal(clamped.positionSeconds, 120);

  const playback = await learning.playbackAccess(learnerId, lessonId, "en");
  assert.equal(playback.access.authorized, true);
  assert.equal(playback.playback.available, false);
  assert.equal(playback.playback.integration, "PHASE_10");
  assert.equal(JSON.stringify(playback).includes("storageKey"), false);
});

test("admin access corrections are audited and enforce expiry rules", async () => {
  const expired = await database.enrollment.create({ data: { userId: otherUserId, packageId, sourceType: "PAYMENT", status: "ACTIVE", expiresAt: new Date(Date.now() - 60_000) } });
  const expiredView = (await learning.listEnrollments(otherUserId)).items.find((item) => item.enrollment.id === expired.id);
  assert.equal(expiredView?.access.status, "EXPIRED");
  assert.equal(expiredView?.courses.length, 0);
  const granted = await learning.grantEnrollment(otherUserId, { packageId, expiresAt: new Date(Date.now() + 60_000).toISOString() }, actorId, "learning-grant");
  assert.equal(granted.sourceType, "ADMIN_GRANT");
  const revoked = await learning.setEnrollmentStatus(granted.id, { status: "REVOKED", revokeReason: "Test correction" }, actorId, "learning-revoke");
  assert.equal(revoked.status, "REVOKED");
  const audit = await database.auditLog.findMany({ where: { resourceId: granted.id }, orderBy: { createdAt: "asc" } });
  assert.deepEqual(audit.map((entry) => entry.action), ["ENROLLMENT_GRANTED", "ENROLLMENT_REVOKED"]);
});
