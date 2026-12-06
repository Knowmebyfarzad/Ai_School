import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { after, before, test } from "node:test";
import Database from "better-sqlite3";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client.js";
import type { DatabaseService } from "../src/database/database.service.js";
import { CatalogService } from "../src/catalog/catalog.service.js";
import { hashPassword } from "../src/auth/password-hasher.js";
import { applyMigrations } from "./migration-helper.js";

let directory: string;
let mediaRoot: string;
let database: PrismaClient;
let catalog: CatalogService;
let actorId: string;

before(async () => {
  directory = await mkdtemp(join(tmpdir(), "ai-school-catalog-"));
  mediaRoot = join(directory, "media");
  const path = join(directory, "test.db");
  const sqlite = new Database(path);
  sqlite.pragma("foreign_keys = ON");
  applyMigrations(sqlite);
  sqlite.close();
  process.env.DATABASE_URL = `file:${path}`;
  process.env.MEDIA_ROOT = mediaRoot;
  process.env.MEDIA_ALLOWED_MIME_TYPES = "image/png";
  process.env.MEDIA_MAX_BYTES = "1000000";
  database = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: `file:${path}` }) });
  await database.$connect();
  await database.locale.createMany({ data: [
    { code: "en", displayName: "English", nativeName: "English", direction: "LTR", isEnabled: true, isDefault: true },
    { code: "fa", displayName: "Persian", nativeName: "فارسی", direction: "RTL", isEnabled: true, isDefault: false },
  ] });
  const actor = await database.user.create({ data: { emailNormalized: "admin@example.com", emailDisplay: "admin@example.com", passwordHash: await hashPassword("A-long-test-password-123"), status: "ACTIVE", emailVerifiedAt: new Date() } });
  actorId = actor.id;
  catalog = new CatalogService(database as unknown as DatabaseService);
});

after(async () => {
  await database.$disconnect();
  await rm(directory, { recursive: true, force: true });
});

test("catalog CRUD preserves translations, ordering, publishing, and locale fallback", async () => {
  const category = await catalog.createCategory({ slug: "ai", baseLocale: "en", translations: [{ localeCode: "en", title: "AI", description: "Artificial intelligence" }, { localeCode: "fa", title: "هوش مصنوعی" }] }, actorId, "catalog-category");
  const course = await catalog.createCourse({ slug: "python", baseLocale: "en", translations: [{ localeCode: "en", title: "Python", description: "Python course" }, { localeCode: "fa", title: "پایتون" }] }, actorId, "catalog-course");
  const lesson = await catalog.createLesson(course.id, { slug: "intro", baseLocale: "en", sortOrder: 0, translations: [{ localeCode: "en", title: "Introduction", description: "Start here" }, { localeCode: "fa", title: "مقدمه" }] }, actorId, "catalog-lesson");
  const item = await catalog.createPackage({ slug: "starter", baseLocale: "en", priceToman: 120000, categoryIds: [category.id], courseIds: [course.id], translations: [{ localeCode: "en", title: "Starter", description: "Starter package" }, { localeCode: "fa", title: "بسته شروع" }] }, actorId, "catalog-package");
  await catalog.setPackageStatus(item.id, "PUBLISHED", actorId, "catalog-publish");
  const fa = await catalog.publicPackages("fa");
  assert.equal(fa[0]?.translation?.title, "بسته شروع");
  const fallback = await catalog.publicPackages("de");
  assert.equal(fallback[0]?.translation?.title, "Starter");
  assert.equal(lesson.sortOrder, 0);
});

test("media upload validates signatures, hashes content, and attaches assets to lessons", async () => {
  const course = await database.course.findUniqueOrThrow({ where: { slug: "python" } });
  const lesson = await database.lesson.findFirstOrThrow({ where: { courseId: course.id } });
  const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 0]);
  const media = await catalog.uploadMedia({ buffer: png, originalname: "cover.png", mimetype: "image/png", size: png.length }, actorId, "media-upload");
  assert.equal(media.status, "READY");
  assert.equal(media.byteSize, String(png.length));
  await catalog.attachMedia(lesson.id, { mediaAssetId: media.id, purpose: "cover", sortOrder: 0 }, actorId, "media-attach");
  assert.equal(await database.lessonMedia.count({ where: { lessonId: lesson.id, mediaAssetId: media.id } }), 1);
  await assert.rejects(() => catalog.uploadMedia({ buffer: Buffer.from("not-png"), originalname: "bad.png", mimetype: "image/png", size: 7 }, actorId, "media-bad"), /signature/);
});
