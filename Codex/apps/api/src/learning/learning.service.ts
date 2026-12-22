import { BadRequestException, ConflictException, Injectable, NotFoundException, Optional } from "@nestjs/common";
import { DatabaseService } from "../database/database.service.js";
import { AuditService } from "../audit/audit.service.js";
import { SpotPlayerService } from "../spotplayer/spotplayer.service.js";
import { CatalogService } from "../catalog/catalog.service.js";
import type { GrantEnrollmentDto, LessonProgressDto } from "./learning.dto.js";

const chooseTranslation = (translations: any[], requested: string, baseLocale: string) => translations.find((item) => item.localeCode === requested) ?? translations.find((item) => item.localeCode === baseLocale) ?? translations[0] ?? null;

const activeEnrollmentWhere = (userId: string, now = new Date()) => ({ userId, status: "ACTIVE", startsAt: { lte: now }, OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] });

const publishedLearningPackageInclude = {
  translations: true,
  courses: {
    where: { course: { status: "PUBLISHED" } },
    orderBy: { sortOrder: "asc" as const },
    include: {
      course: {
        include: {
          translations: true,
          lessons: {
            where: { status: "PUBLISHED" },
            orderBy: { sortOrder: "asc" as const },
            include: { translations: true, media: { orderBy: { sortOrder: "asc" as const }, include: { mediaAsset: true } } },
          },
        },
      },
    },
  },
} as const;

const enrollmentPackageInclude = {
  package: { include: publishedLearningPackageInclude },
  sourceOrderItem: { include: { order: true } },
} as const;

@Injectable()
export class LearningService {
  constructor(private readonly database: DatabaseService, private readonly auditService: AuditService, @Optional() private readonly spotPlayer?: SpotPlayerService, @Optional() private readonly catalog?: CatalogService) {}

  private async locale(requested: string | undefined, userId: string) {
    const [user, locales] = await Promise.all([
      this.database.user.findUnique({ where: { id: userId }, select: { preferredLocaleCode: true } }),
      this.database.locale.findMany({ where: { isEnabled: true }, orderBy: [{ isDefault: "desc" }, { sortOrder: "asc" }, { code: "asc" }] }),
    ]);
    const preferred = requested?.trim().toLocaleLowerCase("en-US") || user?.preferredLocaleCode || undefined;
    const selected = (preferred ? locales.find((item) => item.code === preferred) : undefined) ?? locales.find((item) => item.isDefault) ?? locales[0];
    return { code: selected?.code ?? "en", fallbackUsed: Boolean(preferred && selected?.code !== preferred) };
  }

  private effectiveStatus(enrollment: { status: string; startsAt: Date; expiresAt: Date | null }, now = new Date()) {
    if (enrollment.status !== "ACTIVE") return enrollment.status;
    if (enrollment.startsAt > now) return "SCHEDULED";
    if (enrollment.expiresAt && enrollment.expiresAt <= now) return "EXPIRED";
    return "ACTIVE";
  }

  private async progressFor(userId: string, lessonIds: string[]) {
    if (!lessonIds.length) return new Map<string, { positionSeconds: number; completedAt: Date | null; lastViewedAt: Date }>();
    const rows = await this.database.lessonProgress.findMany({ where: { userId, lessonId: { in: lessonIds } } });
    return new Map(rows.map((row) => [row.lessonId, row]));
  }

  private safeMedia(lesson: any) {
    return lesson.media.filter(({ mediaAsset }: any) => mediaAsset.status === "READY").map(({ mediaAsset, purpose, sortOrder }: any) => ({ id: mediaAsset.id, mimeType: mediaAsset.mimeType, byteSize: mediaAsset.byteSize.toString(), status: mediaAsset.status, purpose, sortOrder }));
  }

  private serializePackage(item: any, enrollment: any, localeCode: string, progress: Map<string, any>) {
    const accessStatus = this.effectiveStatus(enrollment);
    const courses = accessStatus === "ACTIVE" ? item.courses.map(({ sortOrder, course }: any) => {
      const lessons = course.lessons.map((lesson: any) => {
        const translation = chooseTranslation(lesson.translations, localeCode, lesson.baseLocale);
        const row = progress.get(lesson.id);
        return { id: lesson.id, slug: lesson.slug, sortOrder: lesson.sortOrder, durationSeconds: lesson.durationSeconds, title: translation?.title ?? lesson.slug, summary: translation?.summary ?? null, description: translation?.description ?? null, media: this.safeMedia(lesson), progress: { positionSeconds: row?.positionSeconds ?? 0, completed: Boolean(row?.completedAt), completedAt: row?.completedAt ?? null, lastViewedAt: row?.lastViewedAt ?? null } };
      });
      const completed = lessons.filter((lesson: any) => lesson.progress.completed).length;
      return { id: course.id, slug: course.slug, sortOrder, title: chooseTranslation(course.translations, localeCode, course.baseLocale)?.title ?? course.slug, summary: chooseTranslation(course.translations, localeCode, course.baseLocale)?.summary ?? null, lessons, progress: { completedLessons: completed, totalLessons: lessons.length, percent: lessons.length ? Math.round((completed / lessons.length) * 100) : 0 } };
    }) : [];
    const allLessons = courses.flatMap((course: any) => course.lessons);
    const completedLessons = allLessons.filter((lesson: any) => lesson.progress.completed).length;
    const translation = chooseTranslation(item.translations, localeCode, item.baseLocale);
    return {
      id: item.id,
      slug: item.slug,
      title: translation?.title ?? item.slug,
      summary: translation?.summary ?? null,
      description: translation?.description ?? null,
      priceToman: item.priceToman,
      enrollment: { id: enrollment.id, sourceType: enrollment.sourceType, status: accessStatus, startsAt: enrollment.startsAt, expiresAt: enrollment.expiresAt },
      courses,
      progress: { completedLessons, totalLessons: allLessons.length, percent: allLessons.length ? Math.round((completedLessons / allLessons.length) * 100) : 0 },
    };
  }

  private async enrolledPackage(userId: string, packageId: string) {
    const now = new Date();
    const enrollment = await this.database.enrollment.findFirst({ where: { ...activeEnrollmentWhere(userId, now), packageId }, orderBy: { createdAt: "desc" }, include: enrollmentPackageInclude });
    if (!enrollment || enrollment.package.status === "ARCHIVED") throw new NotFoundException("Learning resource not found.");
    return enrollment;
  }

  async profile(userId: string) {
    const user = await this.database.user.findUnique({ where: { id: userId }, include: { preferredLocale: true } });
    if (!user) throw new NotFoundException("User not found.");
    return { id: user.id, email: user.emailDisplay, displayName: user.displayName, status: user.status, preferredLocaleCode: user.preferredLocaleCode, preferredLocale: user.preferredLocale ? { code: user.preferredLocale.code, displayName: user.preferredLocale.displayName, nativeName: user.preferredLocale.nativeName, direction: user.preferredLocale.direction } : null };
  }

  async listOrders(userId: string, page = 1, pageSize = 20, status?: string) {
    const safePage = Math.max(1, Math.floor(page));
    const safePageSize = Math.min(100, Math.max(1, Math.floor(pageSize)));
    const where = { userId, ...(status ? { status } : {}) };
    const [orders, total] = await Promise.all([
      this.database.order.findMany({ where, orderBy: { createdAt: "desc" }, skip: (safePage - 1) * safePageSize, take: safePageSize, include: { items: { include: { package: { select: { id: true, slug: true } } } }, payments: { select: { id: true, providerCode: true, status: true, requestedAmountToman: true, createdAt: true, updatedAt: true, failureCode: true } } } }),
      this.database.order.count({ where }),
    ]);
    return { items: orders.map((order) => ({ id: order.id, orderNumber: order.orderNumber, status: order.status, subtotalToman: order.subtotalToman, discountToman: order.discountToman, totalToman: order.totalToman, currencyUnit: order.currencyUnit, placedAt: order.placedAt, paidAt: order.paidAt, expiresAt: order.expiresAt, createdAt: order.createdAt, items: order.items.map((item) => ({ id: item.id, packageId: item.packageId, packageSlug: item.package.slug, title: item.packageTitleSnapshot, unitPriceToman: item.unitPriceToman, quantity: item.quantity, lineTotalToman: item.lineTotalToman })), payments: order.payments })), page: safePage, pageSize: safePageSize, total };
  }

  async listEnrollments(userId: string, requestedLocale?: string) {
    const locale = await this.locale(requestedLocale, userId);
    const enrollments = await this.database.enrollment.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, include: enrollmentPackageInclude });
    const lessonIds = enrollments.flatMap((enrollment) => enrollment.package.courses.flatMap(({ course }) => course.lessons.map((lesson) => lesson.id)));
    const progress = await this.progressFor(userId, lessonIds);
    return { locale: locale.code, fallbackUsed: locale.fallbackUsed, items: enrollments.map((enrollment) => ({ ...this.serializePackage(enrollment.package, enrollment, locale.code, progress), access: { status: this.effectiveStatus(enrollment), active: this.effectiveStatus(enrollment) === "ACTIVE" } })) };
  }

  async getPackage(userId: string, packageId: string, requestedLocale?: string) {
    const locale = await this.locale(requestedLocale, userId);
    const enrollment = await this.enrolledPackage(userId, packageId);
    const lessonIds = enrollment.package.courses.flatMap(({ course }) => course.lessons.map((lesson) => lesson.id));
    const progress = await this.progressFor(userId, lessonIds);
    return { locale: locale.code, fallbackUsed: locale.fallbackUsed, ...this.serializePackage(enrollment.package, enrollment, locale.code, progress) };
  }

  async getLesson(userId: string, lessonId: string, requestedLocale?: string) {
    const locale = await this.locale(requestedLocale, userId);
    const lesson = await this.database.lesson.findFirst({
      where: {
        id: lessonId,
        status: "PUBLISHED",
        course: {
          status: "PUBLISHED",
          packages: {
            some: {
              package: {
                status: { not: "ARCHIVED" },
                enrollments: { some: activeEnrollmentWhere(userId) },
              },
            },
          },
        },
      },
      include: {
        translations: true,
        media: { orderBy: { sortOrder: "asc" }, include: { mediaAsset: true } },
        course: {
          select: {
            id: true,
            slug: true,
            baseLocale: true,
            translations: true,
            packages: {
              include: {
            package: {
                select: {
                    id: true,
                    slug: true,
                    status: true,
                    enrollments: { where: activeEnrollmentWhere(userId), orderBy: { createdAt: "desc" } },
                  },
                },
              },
            },
          },
        },
      },
    });
    if (!lesson) throw new NotFoundException("Learning resource not found.");
    const packageLink = lesson.course.packages.find(({ package: item }) => item.status !== "ARCHIVED" && item.enrollments.length > 0);
    const enrollment = packageLink?.package.enrollments[0];
    if (!enrollment) throw new NotFoundException("Learning resource not found.");
    const progress = await this.database.lessonProgress.findUnique({ where: { userId_lessonId: { userId, lessonId } } });
    const translation = chooseTranslation(lesson.translations, locale.code, lesson.baseLocale);
    return { locale: locale.code, fallbackUsed: locale.fallbackUsed, id: lesson.id, slug: lesson.slug, course: { id: lesson.course.id, slug: lesson.course.slug, title: chooseTranslation(lesson.course.translations, locale.code, lesson.course.baseLocale)?.title ?? lesson.course.slug }, title: translation?.title ?? lesson.slug, summary: translation?.summary ?? null, description: translation?.description ?? null, durationSeconds: lesson.durationSeconds, media: this.safeMedia(lesson), enrollment: { id: enrollment.id, packageId: packageLink!.package.id, status: this.effectiveStatus(enrollment) }, progress: { positionSeconds: progress?.positionSeconds ?? 0, completed: Boolean(progress?.completedAt), completedAt: progress?.completedAt ?? null, lastViewedAt: progress?.lastViewedAt ?? null } };
  }

  async saveProgress(userId: string, lessonId: string, input: LessonProgressDto) {
    const lesson = await this.database.lesson.findFirst({ where: { id: lessonId, status: "PUBLISHED", course: { status: "PUBLISHED", packages: { some: { package: { status: { not: "ARCHIVED" }, enrollments: { some: activeEnrollmentWhere(userId) } } } } } }, select: { id: true, durationSeconds: true } });
    if (!lesson) throw new NotFoundException("Learning resource not found.");
    const positionSeconds = lesson.durationSeconds === null ? input.positionSeconds : Math.min(input.positionSeconds, lesson.durationSeconds);
    const completedAt = input.completed === true ? new Date() : input.completed === false ? null : undefined;
    const progress = await this.database.lessonProgress.upsert({ where: { userId_lessonId: { userId, lessonId } }, update: { positionSeconds, ...(completedAt === undefined ? {} : { completedAt }), lastViewedAt: new Date() }, create: { userId, lessonId, positionSeconds, completedAt: completedAt ?? null, lastViewedAt: new Date() } });
    return { lessonId: progress.lessonId, positionSeconds: progress.positionSeconds, completed: Boolean(progress.completedAt), completedAt: progress.completedAt, lastViewedAt: progress.lastViewedAt, updatedAt: progress.updatedAt };
  }

  async getStudentMedia(userId: string, lessonId: string, mediaId: string) {
    const media = await this.database.lessonMedia.findFirst({
      where: {
        lessonId,
        mediaAssetId: mediaId,
        mediaAsset: { status: "READY" },
        lesson: { status: "PUBLISHED", course: { status: "PUBLISHED", packages: { some: { package: { status: { not: "ARCHIVED" }, enrollments: { some: activeEnrollmentWhere(userId) } } } } } },
      },
      include: { mediaAsset: true },
    });
    if (!media || !this.catalog) throw new NotFoundException("Learning file not found.");
    return { path: this.catalog.mediaPath(media.mediaAsset.storageKey), filename: media.mediaAsset.originalFilename, mimeType: media.mediaAsset.mimeType, byteSize: media.mediaAsset.byteSize.toString() };
  }

  async listOwnLicenses(userId: string, page = 1, pageSize = 25) {
    if (!this.spotPlayer) return { items: [], page, pageSize, total: 0 };
    return this.spotPlayer.listLicensesForUser(userId, page, pageSize);
  }

  async playbackAccess(userId: string, lessonId: string, requestedLocale?: string) {
    const result = await this.getLesson(userId, lessonId, requestedLocale);
    if (this.spotPlayer) {
      const playback = await this.spotPlayer.playbackForEnrollmentLesson(userId, result.enrollment.id, lessonId);
      return { lesson: result, access: { authorized: true, enrollmentId: result.enrollment.id }, playback };
    }
    const license = await this.database.spotPlayerLicense.findFirst({ where: { enrollmentId: result.enrollment.id }, orderBy: { createdAt: "desc" }, select: { status: true, issuedAt: true, expiresAt: true, revokedAt: true } });
    return { lesson: result, access: { authorized: true, enrollmentId: result.enrollment.id }, playback: { provider: "spotplayer", status: license?.status ?? "NOT_REQUESTED", available: Boolean(license && license.status === "ACTIVE" && !license.revokedAt && (!license.expiresAt || license.expiresAt > new Date())), issuedAt: license?.issuedAt ?? null, expiresAt: license?.expiresAt ?? null, integration: "PHASE_10" } };
  }

  async dashboard(userId: string, requestedLocale?: string) {
    const [profile, orders, enrollments] = await Promise.all([this.profile(userId), this.listOrders(userId, 1, 5), this.listEnrollments(userId, requestedLocale)]);
    const active = enrollments.items.filter((item) => item.access.active);
    const lessons = active.flatMap((item) => item.courses.flatMap((course: any) => course.lessons));
    const latest = lessons.filter((lesson: any) => lesson.progress.lastViewedAt).sort((a: any, b: any) => new Date(b.progress.lastViewedAt).getTime() - new Date(a.progress.lastViewedAt).getTime())[0] ?? null;
    return { profile, locale: enrollments.locale, fallbackUsed: enrollments.fallbackUsed, counts: { orders: orders.total, enrollments: enrollments.items.length, activeEnrollments: active.length, completedLessons: lessons.filter((lesson: any) => lesson.progress.completed).length, accessibleLessons: lessons.length }, subscription: { active: active.length > 0, activeCount: active.length, totalEnrollments: enrollments.items.length, activePackages: active.map((item) => ({ id: item.id, slug: item.slug, title: item.title, status: item.access.status })) }, recentOrders: orders.items, enrollments: enrollments.items.slice(0, 5), continueLearning: latest ? { lessonId: latest.id, title: latest.title, positionSeconds: latest.progress.positionSeconds, lastViewedAt: latest.progress.lastViewedAt } : null, notifications: { items: [], available: false, reason: "NOT_IMPLEMENTED_IN_PHASE_8" } };
  }

  async subscriptionStatus(userId: string, requestedLocale?: string) {
    const enrollments = await this.listEnrollments(userId, requestedLocale);
    const active = enrollments.items.filter((item) => item.access.active);
    return {
      locale: enrollments.locale,
      active: active.length > 0,
      activeCount: active.length,
      totalEnrollments: enrollments.items.length,
      activePackages: active.map((item) => ({
        id: item.id,
        slug: item.slug,
        title: item.title,
        status: item.access.status,
      })),
    };
  }

  async adminUserLearning(userId: string, requestedLocale?: string) {
    const user = await this.profile(userId);
    const enrollments = await this.listEnrollments(userId, requestedLocale);
    const lessonIds = enrollments.items.flatMap((item) => item.courses.flatMap((course: any) => course.lessons.map((lesson: any) => lesson.id)));
    const progress = await this.database.lessonProgress.findMany({ where: { userId, lessonId: { in: lessonIds } }, orderBy: { lastViewedAt: "desc" } });
    return { user, enrollments, progress };
  }

  async grantEnrollment(userId: string, input: GrantEnrollmentDto, actorUserId: string, requestId: string) {
    const [user, item] = await Promise.all([this.database.user.findUnique({ where: { id: userId }, select: { id: true } }), this.database.package.findUnique({ where: { id: input.packageId }, select: { id: true, status: true } })]);
    if (!user) throw new NotFoundException("User not found.");
    if (!item || item.status === "ARCHIVED") throw new NotFoundException("Package not found.");
    const existing = await this.database.enrollment.findFirst({ where: { userId, packageId: input.packageId, status: "ACTIVE", OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] }, select: { id: true } });
    if (existing) throw new ConflictException("The user already has active access to this package.");
    const startsAt = input.startsAt ? new Date(input.startsAt) : new Date();
    const expiresAt = input.expiresAt ? new Date(input.expiresAt) : null;
    if (expiresAt && expiresAt <= startsAt) throw new BadRequestException("Enrollment expiry must be after its start.");
    const enrollment = await this.database.enrollment.create({ data: { userId, packageId: input.packageId, sourceType: "ADMIN_GRANT", status: "ACTIVE", startsAt, expiresAt, grantedByUserId: actorUserId } });
    await this.auditService.record({ actorUserId, actorType: "ADMIN", action: "ENROLLMENT_GRANTED", resourceType: "ENROLLMENT", resourceId: enrollment.id, outcome: "SUCCESS", requestId, changes: { userId, packageId: input.packageId, startsAt, expiresAt } });
    return enrollment;
  }

  async setEnrollmentStatus(id: string, input: { status: "ACTIVE" | "REVOKED"; revokeReason?: string }, actorUserId: string, requestId: string) {
    const existing = await this.database.enrollment.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException("Enrollment not found.");
    if (input.status === "ACTIVE" && existing.expiresAt && existing.expiresAt <= new Date()) throw new BadRequestException("An expired enrollment cannot be reactivated.");
    const enrollment = await this.database.enrollment.update({ where: { id }, data: { status: input.status, revokeReason: input.status === "REVOKED" ? input.revokeReason?.trim() || "ADMIN_REVOKED" : null } });
    await this.auditService.record({ actorUserId, actorType: "ADMIN", action: input.status === "REVOKED" ? "ENROLLMENT_REVOKED" : "ENROLLMENT_REACTIVATED", resourceType: "ENROLLMENT", resourceId: id, outcome: "SUCCESS", requestId, changes: { from: existing.status, to: input.status, revokeReason: enrollment.revokeReason } });
    return enrollment;
  }
}
