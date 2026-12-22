import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { extname, join, relative, resolve } from "node:path";
import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { DatabaseService } from "../database/database.service.js";
import { AuditService } from "../audit/audit.service.js";
import { sha256Hex } from "../common/data-integrity.js";
import { loadEnvironment } from "../config/environment.js";
import type { AttachMediaDto, CategoryDto, CourseDto, LessonDto, PackageDto, TranslationDto } from "./catalog.dto.js";

const CONTENT_STATUSES = new Set(["DRAFT", "PUBLISHED", "INACTIVE", "ARCHIVED"]);

const packageInclude = {
  translations: true,
  courses: { orderBy: { sortOrder: "asc" as const }, include: { course: { include: { translations: true } } } },
  categories: { include: { category: { include: { translations: true } } } },
} as const;

const courseInclude = {
  translations: true,
  lessons: { orderBy: { sortOrder: "asc" as const }, include: { translations: true, media: { orderBy: { sortOrder: "asc" as const }, include: { mediaAsset: true } } } },
} as const;

const categoryInclude = { translations: true, children: true } as const;

const slugify = (value: string) => value.trim().toLocaleLowerCase("en-US").replace(/[^a-z0-9\u0600-\u06ff]+/g, "-").replace(/^-+|-+$/g, "");

const ensureUniqueTranslations = (translations: TranslationDto[], baseLocale: string) => {
  if (!translations.some((translation) => translation.localeCode === baseLocale)) throw new BadRequestException("The base locale must have a translation.");
  const locales = translations.map((translation) => translation.localeCode);
  if (new Set(locales).size !== locales.length) throw new BadRequestException("Each locale may have only one translation.");
};

const translationData = (translation: TranslationDto) => ({
  locale: { connect: { code: translation.localeCode } },
  title: translation.title.trim(),
  summary: translation.summary?.trim() || null,
  description: translation.description?.trim() || "",
  seoTitle: translation.seoTitle?.trim() || null,
  seoDescription: translation.seoDescription?.trim() || null,
});

const courseTranslationData = (translation: TranslationDto) => ({
  locale: { connect: { code: translation.localeCode } },
  title: translation.title.trim(),
  summary: translation.summary?.trim() || null,
  description: translation.description?.trim() || null,
});

const chooseTranslation = <T extends { localeCode: string }>(translations: T[], requested: string, baseLocale: string) => translations.find((item) => item.localeCode === requested) ?? translations.find((item) => item.localeCode === baseLocale) ?? translations[0] ?? null;

@Injectable()
export class CatalogService {
  private readonly environment = loadEnvironment();

  constructor(private readonly database: DatabaseService, private readonly auditService?: AuditService) {}

  private async audit(actorUserId: string, action: string, resourceType: string, resourceId: string | undefined, requestId: string, changes?: Record<string, unknown>) {
    if (this.auditService) await this.auditService.record({ actorUserId, actorType: "ADMIN", action, resourceType, resourceId, outcome: "SUCCESS", requestId, changes });
  }

  private async ensureLocales(baseLocale: string, translations: TranslationDto[]) {
    ensureUniqueTranslations(translations, baseLocale);
    const codes = [...new Set([baseLocale, ...translations.map((translation) => translation.localeCode)])];
    const locales = await this.database.locale.findMany({ where: { code: { in: codes } }, select: { code: true } });
    if (locales.length !== codes.length) throw new BadRequestException("Every translation locale must exist.");
  }

  private validateStatus(status: string) {
    if (!CONTENT_STATUSES.has(status)) throw new BadRequestException("Unsupported content status.");
  }

  async listPackages(status?: string, search?: string) {
    if (status) this.validateStatus(status);
    return this.database.package.findMany({ where: { ...(status ? { status } : {}), ...(search ? { OR: [{ slug: { contains: search } }, { translations: { some: { title: { contains: search } } } }] } : {}) }, include: packageInclude, orderBy: { updatedAt: "desc" } });
  }

  async getPackage(id: string) {
    const item = await this.database.package.findUnique({ where: { id }, include: packageInclude });
    if (!item) throw new NotFoundException("Package not found.");
    return item;
  }

  async createPackage(input: PackageDto, actorUserId: string, requestId: string) {
    const slug = slugify(input.slug);
    if (!slug) throw new BadRequestException("A valid package slug is required.");
    await this.ensureLocales(input.baseLocale, input.translations);
    try {
      const item = await this.database.package.create({ data: { slug, baseLocale: input.baseLocale, priceToman: input.priceToman, createdById: actorUserId, updatedById: actorUserId, translations: { create: input.translations.map(translationData) }, categories: { create: [...new Set(input.categoryIds)].map((categoryId) => ({ categoryId })) }, courses: { create: [...new Set(input.courseIds)].map((courseId, index) => ({ courseId, sortOrder: index })) } }, include: packageInclude });
      await this.audit(actorUserId, "PACKAGE_CREATED", "PACKAGE", item.id, requestId, { slug });
      return item;
    } catch (error) {
      if ((error as { code?: string }).code === "P2002") throw new ConflictException("A package with this slug already exists.");
      throw error;
    }
  }

  async updatePackage(id: string, input: PackageDto, actorUserId: string, requestId: string) {
    const existing = await this.getPackage(id);
    if (existing.status === "ARCHIVED") throw new ForbiddenException("Archived content cannot be edited.");
    await this.ensureLocales(input.baseLocale, input.translations);
    const slug = slugify(input.slug);
    const item = await this.database.package.update({ where: { id }, data: { slug, baseLocale: input.baseLocale, priceToman: input.priceToman, updatedById: actorUserId, translations: { deleteMany: {}, create: input.translations.map(translationData) }, categories: { deleteMany: {}, create: [...new Set(input.categoryIds)].map((categoryId) => ({ categoryId })) }, courses: { deleteMany: {}, create: [...new Set(input.courseIds)].map((courseId, index) => ({ courseId, sortOrder: index })) } }, include: packageInclude });
    await this.audit(actorUserId, "PACKAGE_UPDATED", "PACKAGE", id, requestId, { slug });
    return item;
  }

  async setPackageStatus(id: string, status: string, actorUserId: string, requestId: string) {
    this.validateStatus(status);
    const existing = await this.getPackage(id);
    if (status === "PUBLISHED" && !existing.translations.some((translation) => translation.localeCode === existing.baseLocale)) throw new BadRequestException("The base translation is required before publishing.");
    const item = await this.database.package.update({ where: { id }, data: { status, publishedAt: status === "PUBLISHED" ? new Date() : existing.publishedAt, archivedAt: status === "ARCHIVED" ? new Date() : status === "DRAFT" ? null : existing.archivedAt, updatedById: actorUserId }, include: packageInclude });
    await this.audit(actorUserId, "PACKAGE_STATUS_CHANGED", "PACKAGE", id, requestId, { from: existing.status, to: status });
    return item;
  }

  async deletePackage(id: string, actorUserId: string, requestId: string) {
    const existing = await this.getPackage(id);
    if (!["DRAFT", "INACTIVE"].includes(existing.status)) throw new ForbiddenException("Only draft or inactive packages may be deleted.");
    const [orders, enrollments] = await Promise.all([this.database.orderItem.count({ where: { packageId: id } }), this.database.enrollment.count({ where: { packageId: id } })]);
    if (orders || enrollments) throw new ConflictException("This package has commercial or enrollment history and cannot be deleted.");
    await this.database.$transaction(async (transaction) => {
      await transaction.packageCategory.deleteMany({ where: { packageId: id } });
      await transaction.packageCourse.deleteMany({ where: { packageId: id } });
      await transaction.packageTranslation.deleteMany({ where: { packageId: id } });
      await transaction.package.delete({ where: { id } });
    });
    await this.audit(actorUserId, "PACKAGE_DELETED", "PACKAGE", id, requestId);
    return { status: "ok" };
  }

  async listCourses(status?: string) {
    if (status) this.validateStatus(status);
    return this.database.course.findMany({ where: status ? { status } : undefined, include: courseInclude, orderBy: { updatedAt: "desc" } });
  }

  async getCourse(id: string) {
    const item = await this.database.course.findUnique({ where: { id }, include: courseInclude });
    if (!item) throw new NotFoundException("Course not found.");
    return item;
  }

  async createCourse(input: CourseDto, actorUserId: string, requestId: string) {
    const slug = slugify(input.slug);
    await this.ensureLocales(input.baseLocale, input.translations);
    const item = await this.database.course.create({ data: { slug, baseLocale: input.baseLocale, translations: { create: input.translations.map(courseTranslationData) } }, include: courseInclude });
    await this.audit(actorUserId, "COURSE_CREATED", "COURSE", item.id, requestId, { slug });
    return item;
  }

  async updateCourse(id: string, input: CourseDto, actorUserId: string, requestId: string) {
    const existing = await this.getCourse(id);
    if (existing.status === "ARCHIVED") throw new ForbiddenException("Archived content cannot be edited.");
    await this.ensureLocales(input.baseLocale, input.translations);
    const item = await this.database.course.update({ where: { id }, data: { slug: slugify(input.slug), baseLocale: input.baseLocale, translations: { deleteMany: {}, create: input.translations.map(courseTranslationData) } }, include: courseInclude });
    await this.audit(actorUserId, "COURSE_UPDATED", "COURSE", id, requestId);
    return item;
  }

  async setCourseStatus(id: string, status: string, actorUserId: string, requestId: string) {
    this.validateStatus(status);
    const existing = await this.getCourse(id);
    const item = await this.database.course.update({ where: { id }, data: { status } , include: courseInclude });
    await this.audit(actorUserId, "COURSE_STATUS_CHANGED", "COURSE", id, requestId, { from: existing.status, to: status });
    return item;
  }

  async deleteCourse(id: string, actorUserId: string, requestId: string) {
    const existing = await this.getCourse(id);
    if (existing.status !== "DRAFT") throw new ForbiddenException("Only draft courses may be deleted.");
    const packageLinks = await this.database.packageCourse.count({ where: { courseId: id } });
    if (packageLinks || existing.lessons.length) throw new ConflictException("Remove package links and lessons before deleting this course.");
    await this.database.$transaction([this.database.courseTranslation.deleteMany({ where: { courseId: id } }), this.database.course.delete({ where: { id } })]);
    await this.audit(actorUserId, "COURSE_DELETED", "COURSE", id, requestId);
    return { status: "ok" };
  }

  async createLesson(courseId: string, input: LessonDto, actorUserId: string, requestId: string) {
    await this.getCourse(courseId);
    await this.ensureLocales(input.baseLocale, input.translations);
    const item = await this.database.lesson.create({ data: { courseId, slug: slugify(input.slug), baseLocale: input.baseLocale, sortOrder: input.sortOrder, durationSeconds: input.durationSeconds, translations: { create: input.translations.map(courseTranslationData) } }, include: { translations: true, media: { include: { mediaAsset: true } } } });
    await this.audit(actorUserId, "LESSON_CREATED", "LESSON", item.id, requestId);
    return item;
  }

  async updateLesson(id: string, input: LessonDto, actorUserId: string, requestId: string) {
    const existing = await this.database.lesson.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException("Lesson not found.");
    await this.ensureLocales(input.baseLocale, input.translations);
    const item = await this.database.lesson.update({ where: { id }, data: { slug: slugify(input.slug), baseLocale: input.baseLocale, sortOrder: input.sortOrder, durationSeconds: input.durationSeconds, translations: { deleteMany: {}, create: input.translations.map(courseTranslationData) } }, include: { translations: true, media: { include: { mediaAsset: true } } } });
    await this.audit(actorUserId, "LESSON_UPDATED", "LESSON", id, requestId);
    return item;
  }

  async setLessonStatus(id: string, status: string, actorUserId: string, requestId: string) {
    this.validateStatus(status);
    const existing = await this.database.lesson.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException("Lesson not found.");
    const item = await this.database.lesson.update({ where: { id }, data: { status }, include: { translations: true, media: { include: { mediaAsset: true } } } });
    await this.audit(actorUserId, "LESSON_STATUS_CHANGED", "LESSON", id, requestId, { from: existing.status, to: status });
    return item;
  }

  async deleteLesson(id: string, actorUserId: string, requestId: string) {
    const existing = await this.database.lesson.findUnique({ where: { id }, include: { media: true } });
    if (!existing) throw new NotFoundException("Lesson not found.");
    if (existing.status !== "DRAFT" || existing.media.length) throw new ConflictException("Only draft lessons without media may be deleted.");
    await this.database.$transaction([this.database.lessonTranslation.deleteMany({ where: { lessonId: id } }), this.database.lesson.delete({ where: { id } })]);
    await this.audit(actorUserId, "LESSON_DELETED", "LESSON", id, requestId);
    return { status: "ok" };
  }

  async listCategories() { return this.database.category.findMany({ include: categoryInclude, orderBy: [{ sortOrder: "asc" }, { slug: "asc" }] }); }

  async createCategory(input: CategoryDto, actorUserId: string, requestId: string) {
    await this.ensureLocales(input.baseLocale, input.translations);
    if (input.parentId && !(await this.database.category.findUnique({ where: { id: input.parentId }, select: { id: true } }))) throw new BadRequestException("Parent category not found.");
    const item = await this.database.category.create({ data: { slug: slugify(input.slug), baseLocale: input.baseLocale, parentId: input.parentId, sortOrder: input.sortOrder ?? 0, translations: { create: input.translations.map((translation) => ({ locale: { connect: { code: translation.localeCode } }, name: translation.title.trim(), description: translation.description?.trim() || null })) } }, include: categoryInclude });
    await this.audit(actorUserId, "CATEGORY_CREATED", "CATEGORY", item.id, requestId);
    return item;
  }

  async updateCategory(id: string, input: CategoryDto, actorUserId: string, requestId: string) {
    const existing = await this.database.category.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException("Category not found.");
    if (input.parentId === id) throw new BadRequestException("A category cannot be its own parent.");
    await this.ensureLocales(input.baseLocale, input.translations);
    const item = await this.database.category.update({ where: { id }, data: { slug: slugify(input.slug), baseLocale: input.baseLocale, parentId: input.parentId, sortOrder: input.sortOrder ?? 0, translations: { deleteMany: {}, create: input.translations.map((translation) => ({ locale: { connect: { code: translation.localeCode } }, name: translation.title.trim(), description: translation.description?.trim() || null })) } }, include: categoryInclude });
    await this.audit(actorUserId, "CATEGORY_UPDATED", "CATEGORY", id, requestId);
    return item;
  }

  async setCategoryStatus(id: string, status: string, actorUserId: string, requestId: string) {
    this.validateStatus(status);
    const existing = await this.database.category.findUnique({ where: { id }, include: { translations: true } });
    if (!existing) throw new NotFoundException("Category not found.");
    if (status === "PUBLISHED" && !existing.translations.some((translation) => translation.localeCode === existing.baseLocale)) throw new BadRequestException("The base translation is required before publishing.");
    const item = await this.database.category.update({ where: { id }, data: { status }, include: categoryInclude });
    await this.audit(actorUserId, "CATEGORY_STATUS_CHANGED", "CATEGORY", id, requestId, { from: existing.status, to: status });
    return item;
  }

  async deleteCategory(id: string, actorUserId: string, requestId: string) {
    const existing = await this.database.category.findUnique({ where: { id }, include: { children: true, packages: true } });
    if (!existing) throw new NotFoundException("Category not found.");
    if (existing.children.length || existing.packages.length) throw new ConflictException("Remove child and package links before deleting this category.");
    await this.database.$transaction([this.database.categoryTranslation.deleteMany({ where: { categoryId: id } }), this.database.category.delete({ where: { id } })]);
    await this.audit(actorUserId, "CATEGORY_DELETED", "CATEGORY", id, requestId);
    return { status: "ok" };
  }

  async attachMedia(lessonId: string, input: AttachMediaDto, actorUserId: string, requestId: string) {
    const [lesson, media] = await Promise.all([this.database.lesson.findUnique({ where: { id: lessonId }, select: { id: true } }), this.database.mediaAsset.findUnique({ where: { id: input.mediaAssetId } })]);
    if (!lesson || !media) throw new NotFoundException("Lesson or media asset not found.");
    const link = await this.database.lessonMedia.upsert({ where: { lessonId_mediaAssetId: { lessonId, mediaAssetId: input.mediaAssetId } }, update: { purpose: input.purpose, sortOrder: input.sortOrder }, create: { lessonId, mediaAssetId: input.mediaAssetId, purpose: input.purpose, sortOrder: input.sortOrder }, include: { mediaAsset: true } });
    await this.audit(actorUserId, "LESSON_MEDIA_ATTACHED", "LESSON", lessonId, requestId, { mediaAssetId: input.mediaAssetId });
    return link;
  }

  async uploadMedia(file: { buffer: Buffer; originalname: string; mimetype: string; size: number } | undefined, actorUserId: string, requestId: string) {
    if (!file) throw new BadRequestException("A media file is required.");
    if (!this.environment.mediaAllowedMimeTypes.includes(file.mimetype)) throw new BadRequestException("This media type is not allowed.");
    if (file.size <= 0 || file.size > this.environment.mediaMaxBytes) throw new BadRequestException("The media file exceeds the configured size limit.");
    if (!this.hasValidSignature(file.buffer, file.mimetype)) throw new BadRequestException("The file signature does not match the declared media type.");
    const extension = extname(file.originalname).toLowerCase().replace(/[^a-z0-9.]/g, "").slice(0, 12);
    const storageKey = `${new Date().getUTCFullYear()}/${String(new Date().getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}${extension}`;
    const root = resolve(this.environment.mediaRoot);
    const target = resolve(join(root, storageKey));
    if (!relative(root, target) || relative(root, target).startsWith("..")) throw new BadRequestException("Invalid storage key.");
    await mkdir(resolve(target, ".."), { recursive: true });
    await writeFile(target, file.buffer, { flag: "wx" });
    try {
      const item = await this.database.mediaAsset.create({ data: { storageKey, originalFilename: file.originalname.slice(0, 255), mimeType: file.mimetype, byteSize: BigInt(file.size), checksumSha256: sha256Hex(file.buffer), status: "READY", processingJson: JSON.stringify({ processing: "NOT_REQUIRED", uploadedBy: actorUserId }) } });
      await this.audit(actorUserId, "MEDIA_UPLOADED", "MEDIA", item.id, requestId, { mimeType: file.mimetype, byteSize: file.size });
      return { ...item, byteSize: item.byteSize.toString() };
    } catch (error) {
      await unlink(target).catch(() => undefined);
      throw error;
    }
  }

  async listMedia(status?: string) {
    const items = await this.database.mediaAsset.findMany({ where: status ? { status } : undefined, include: { lessons: { include: { lesson: true } } }, orderBy: { createdAt: "desc" } });
    return items.map((item) => ({ ...item, byteSize: item.byteSize.toString() }));
  }

  async getMedia(id: string) {
    const item = await this.database.mediaAsset.findUnique({ where: { id } });
    if (!item) throw new NotFoundException("Media asset not found.");
    return { ...item, byteSize: item.byteSize.toString() };
  }

  async deleteMedia(id: string, actorUserId: string, requestId: string) {
    const item = await this.database.mediaAsset.findUnique({ where: { id } });
    if (!item) throw new NotFoundException("Media asset not found.");
    await this.database.$transaction([
      this.database.lessonMedia.deleteMany({ where: { mediaAssetId: id } }),
      this.database.mediaAsset.delete({ where: { id } }),
    ]);
    await unlink(this.mediaPath(item.storageKey)).catch(() => undefined);
    await this.audit(actorUserId, "MEDIA_DELETED", "MEDIA", id, requestId);
    return { status: "ok" };
  }

  mediaPath(storageKey: string) {
    const root = resolve(this.environment.mediaRoot);
    const target = resolve(join(root, storageKey));
    const rel = relative(root, target);
    if (!rel || rel.startsWith("..") || rel.split(/[\\/]/).includes("..")) throw new ForbiddenException("Invalid media path.");
    return target;
  }

  private hasValidSignature(buffer: Buffer, mimeType: string) {
    if (mimeType === "application/pdf") return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
    if (mimeType === "image/png") return buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    if (mimeType === "image/jpeg") return buffer.subarray(0, 3).equals(Buffer.from([255, 216, 255]));
    if (mimeType === "image/webp") return buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP";
    return ["video/mp4", "video/webm", "audio/mpeg", "audio/mp4"].includes(mimeType);
  }

  async publicPackages(localeCode: string) {
    const packages = await this.database.package.findMany({ where: { status: "PUBLISHED" }, include: packageInclude, orderBy: { publishedAt: "desc" } });
    return packages.map((item) => ({ id: item.id, slug: item.slug, baseLocale: item.baseLocale, priceToman: item.priceToman, translation: chooseTranslation(item.translations, localeCode, item.baseLocale), courses: item.courses.map((course) => ({ id: course.course.id, slug: course.course.slug, translation: chooseTranslation(course.course.translations, localeCode, course.course.baseLocale) })), categories: item.categories.map((category) => ({ id: category.category.id, slug: category.category.slug, translation: chooseTranslation(category.category.translations, localeCode, category.category.baseLocale) })) }));
  }
}
