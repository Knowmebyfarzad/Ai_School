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
import { PublicStorefrontService } from "../src/catalog/public-storefront.service.js";
import type { PublicCatalogQueryDto, PublicSettingQueryDto } from "../src/catalog/public-storefront.dto.js";
import { hashPassword } from "../src/auth/password-hasher.js";
import { applyMigrations } from "./migration-helper.js";

let directory: string;
let database: PrismaClient;
let catalog: CatalogService;
let storefront: PublicStorefrontService;
let actorId: string;

before(async () => {
  directory = await mkdtemp(join(tmpdir(), "ai-school-public-storefront-"));
  const path = join(directory, "test.db");
  const sqlite = new Database(path);
  sqlite.pragma("foreign_keys = ON");
  applyMigrations(sqlite);
  sqlite.close();
  process.env.DATABASE_URL = `file:${path}`;
  database = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: `file:${path}` }) });
  await database.$connect();
  await database.locale.createMany({ data: [
    { code: "en", displayName: "English", nativeName: "English", direction: "LTR", isEnabled: true, isDefault: true, sortOrder: 1 },
    { code: "fa", displayName: "Persian", nativeName: "فارسی", direction: "RTL", isEnabled: true, isDefault: false, sortOrder: 2 },
    { code: "de", displayName: "German", nativeName: "Deutsch", direction: "LTR", isEnabled: false, isDefault: false, sortOrder: 3 },
  ] });
  const actor = await database.user.create({ data: { emailNormalized: "phase7@example.com", emailDisplay: "phase7@example.com", passwordHash: await hashPassword("A-long-test-password-123"), status: "ACTIVE", emailVerifiedAt: new Date() } });
  actorId = actor.id;
  catalog = new CatalogService(database as unknown as DatabaseService);
  storefront = new PublicStorefrontService(database as unknown as DatabaseService, new AuditService(database as unknown as DatabaseService));
});

after(async () => {
  await database.$disconnect();
  await rm(directory, { recursive: true, force: true });
});

test("public catalog exposes published content with locale fallback, filters, and details", async () => {
  const category = await catalog.createCategory({ slug: "ai", baseLocale: "en", translations: [{ localeCode: "en", title: "AI", description: "Artificial intelligence" }, { localeCode: "fa", title: "هوش مصنوعی" }] }, actorId, "phase7-category");
  await catalog.setCategoryStatus(category.id, "PUBLISHED", actorId, "phase7-category-publish");
  const course = await catalog.createCourse({ slug: "python", baseLocale: "en", translations: [{ localeCode: "en", title: "Python", description: "Python course" }, { localeCode: "fa", title: "پایتون" }] }, actorId, "phase7-course");
  await catalog.setCourseStatus(course.id, "PUBLISHED", actorId, "phase7-course-publish");
  const lesson = await catalog.createLesson(course.id, { slug: "intro", baseLocale: "en", sortOrder: 0, translations: [{ localeCode: "en", title: "Introduction", description: "Start here" }, { localeCode: "fa", title: "مقدمه" }] }, actorId, "phase7-lesson");
  await catalog.setLessonStatus(lesson.id, "PUBLISHED", actorId, "phase7-lesson-publish");
  const item = await catalog.createPackage({ slug: "starter", baseLocale: "en", priceToman: 120000, categoryIds: [category.id], courseIds: [course.id], translations: [{ localeCode: "en", title: "Starter", summary: "Learn the basics", description: "Starter package", seoTitle: "Starter SEO", seoDescription: "Starter description" }, { localeCode: "fa", title: "بسته شروع", summary: "یادگیری پایه", description: "بسته آموزشی" }] }, actorId, "phase7-package");
  await catalog.setPackageStatus(item.id, "PUBLISHED", actorId, "phase7-package-publish");

  const fa = await storefront.listPackages({ locale: "fa", page: 1, pageSize: 10, sort: "newest" } as PublicCatalogQueryDto);
  assert.equal(fa.meta.locale, "fa");
  assert.equal(fa.items[0]?.translation?.title, "بسته شروع");
  assert.equal(fa.items[0]?.courses[0]?.translation?.title, "پایتون");
  assert.equal(fa.items[0]?.seo.title, "بسته شروع");

  const fallback = await storefront.listPackages({ locale: "de", page: 1, pageSize: 10, sort: "price_desc" } as PublicCatalogQueryDto);
  assert.equal(fallback.meta.locale, "en");
  assert.equal(fallback.items[0]?.translation?.title, "Starter");
  assert.equal(fallback.items[0]?.fallbackUsed, true);

  const filtered = await storefront.listPackages({ locale: "en", category: "ai", minPriceToman: 100000, maxPriceToman: 200000, page: 1, pageSize: 10, sort: "price_asc" } as PublicCatalogQueryDto);
  assert.equal(filtered.meta.total, 1);
  assert.equal((await storefront.listCategories("fa")).items[0]?.translation?.name, "هوش مصنوعی");

  const detail = await storefront.getPackage("starter", "fa");
  assert.equal(detail.translation?.title, "بسته شروع");
  assert.equal(detail.courses[0]?.lessons[0]?.translation?.title, "مقدمه");
  assert.equal(detail.seo.title, "بسته شروع");
});

test("public locales and translated public settings are managed safely", async () => {
  const setting = await storefront.upsertSetting({ key: "public.homepage", valueType: "json", value: { title: "Welcome" }, isPublic: true, translations: [{ localeCode: "en", value: { title: "Welcome" } }, { localeCode: "fa", value: { title: "خوش آمدید" } }] }, actorId, "phase7-setting");
  assert.deepEqual(setting.translations.find((translation) => translation.localeCode === "fa")?.value, { title: "خوش آمدید" });
  const fa = await storefront.getPublicSetting("public.homepage", "fa");
  assert.deepEqual(fa.item.value, { title: "خوش آمدید" });
  assert.equal((await storefront.listPublicSettings({ prefix: "public.", locale: "en" } as PublicSettingQueryDto)).items.length, 1);
  await assert.rejects(() => storefront.getPublicSetting("private.missing", "en"), /Public setting not found/);

  const locales = await storefront.listPublicLocales();
  assert.deepEqual(locales.locales.map((locale) => locale.code), ["en", "fa"]);
  await storefront.updateLocale("de", { isEnabled: true, sortOrder: 3 }, actorId, "phase7-locale-enable");
  assert.deepEqual((await storefront.listPublicLocales()).locales.map((locale) => locale.code), ["en", "fa", "de"]);
  await assert.rejects(() => storefront.updateLocale("en", { isDefault: false }, actorId, "phase7-default-reject"), /default locale cannot be unset/);
});
