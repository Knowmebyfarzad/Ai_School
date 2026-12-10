import { randomUUID } from "node:crypto";
import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, ServiceUnavailableException } from "@nestjs/common";
import { AuditService } from "../audit/audit.service.js";
import { DatabaseService } from "../database/database.service.js";
import { loadEnvironment } from "../config/environment.js";
import { OfflineSpotPlayerProvider } from "./offline-spotplayer.provider.js";
import type { LicenseRenewDto, LicenseScopeDto } from "./spotplayer.dto.js";
import type { SpotPlayerProvider, SpotPlayerScopeType } from "./spotplayer-provider.js";

const ACTIVE_JOB_STATUSES = ["QUEUED", "RETRY", "RUNNING"];
const ACTIVE_ENROLLMENT_STATUSES = ["ACTIVE"];

@Injectable()
export class SpotPlayerService {
  private readonly environment = loadEnvironment();

  constructor(private readonly database: DatabaseService, private readonly auditService: AuditService, private readonly offlineProvider: OfflineSpotPlayerProvider) {}

  private provider(): SpotPlayerProvider {
    if (this.environment.spotPlayerProviderCode === "offline") return this.offlineProvider;
    throw new ServiceUnavailableException(`Unsupported SpotPlayer provider: ${this.environment.spotPlayerProviderCode}`);
  }

  private errorCode(error: unknown) {
    const value = error as { code?: string; response?: { status?: number } };
    return value?.code || (value?.response?.status ? `HTTP_${value.response.status}` : error instanceof Error ? error.name : "SPOTPLAYER_ERROR");
  }

  private effectiveEnrollment(enrollment: { status: string; startsAt: Date; expiresAt: Date | null }) {
    const now = new Date();
    return enrollment.status === "ACTIVE" && enrollment.startsAt <= now && (!enrollment.expiresAt || enrollment.expiresAt > now);
  }

  private async enrollmentForLicense(enrollmentId: string) {
    const enrollment = await this.database.enrollment.findUnique({ where: { id: enrollmentId }, include: { package: { select: { id: true, slug: true, status: true } }, user: { select: { id: true, emailDisplay: true, displayName: true } } } });
    if (!enrollment) throw new NotFoundException("Enrollment not found.");
    return enrollment;
  }

  private async validateScope(packageId: string, input: LicenseScopeDto) {
    const scopedEntityId = input.scopedEntityId?.trim() || null;
    if (input.scopeType === "PACKAGE") {
      if (scopedEntityId && scopedEntityId !== packageId) throw new BadRequestException("Package scope must match the enrollment package.");
      return packageId;
    }
    if (!scopedEntityId) throw new BadRequestException(`${input.scopeType} scope requires an entity id.`);
    if (input.scopeType === "COURSE") {
      const course = await this.database.course.findFirst({ where: { id: scopedEntityId, packages: { some: { packageId } } }, select: { id: true } });
      if (!course) throw new NotFoundException("Course is not part of the enrolled package.");
      return scopedEntityId;
    }
    const lesson = await this.database.lesson.findFirst({ where: { id: scopedEntityId, course: { packages: { some: { packageId } } } }, select: { id: true } });
    if (!lesson) throw new NotFoundException("Lesson is not part of the enrolled package.");
    return scopedEntityId;
  }

  private async queueIssue(licenseId: string) {
    const openJob = await this.database.licenseJob.findFirst({ where: { licenseId, operation: "ISSUE", status: { in: ACTIVE_JOB_STATUSES } }, orderBy: { createdAt: "desc" } });
    if (openJob) return openJob;
    return this.database.licenseJob.create({ data: { licenseId, operation: "ISSUE", status: "QUEUED", nextAttemptAt: new Date() } });
  }

  async requestLicense(enrollmentId: string, input: LicenseScopeDto, actorUserId?: string, requestId = `system-${randomUUID()}`) {
    const enrollment = await this.enrollmentForLicense(enrollmentId);
    if (enrollment.package.status === "ARCHIVED") throw new NotFoundException("Package not found.");
    if (!this.effectiveEnrollment(enrollment)) throw new ForbiddenException("The enrollment is not active.");
    const scopedEntityId = await this.validateScope(enrollment.packageId, input);
    let license = await this.database.spotPlayerLicense.findFirst({ where: { enrollmentId, scopeType: input.scopeType, scopedEntityId }, include: { jobs: { orderBy: { createdAt: "desc" }, take: 1 } } });
    let createdLicense = false;
    const validActive = license?.status === "ACTIVE" && !license.revokedAt && (!license.expiresAt || license.expiresAt > new Date());
    if (!license) {
      try {
        license = await this.database.spotPlayerLicense.create({ data: { enrollmentId, scopeType: input.scopeType, scopedEntityId, status: "PENDING" }, include: { jobs: { orderBy: { createdAt: "desc" }, take: 1 } } });
        createdLicense = true;
      } catch (error) {
        if ((error as { code?: string })?.code !== "P2002") throw error;
        license = await this.database.spotPlayerLicense.findFirst({ where: { enrollmentId, scopeType: input.scopeType, scopedEntityId }, include: { jobs: { orderBy: { createdAt: "desc" }, take: 1 } } });
        if (!license) throw error;
      }
    }
    if (!validActive) {
      if (license.status === "REVOKED") throw new ConflictException("The license is revoked; use the controlled renewal flow.");
      if (license.status !== "PENDING") license = await this.database.spotPlayerLicense.update({ where: { id: license.id }, data: { status: "PENDING", revokedAt: null, lastErrorCode: null }, include: { jobs: { orderBy: { createdAt: "desc" }, take: 1 } } });
      const job = await this.queueIssue(license.id);
      if (actorUserId) await this.auditService.record({ actorUserId, actorType: "ADMIN", action: "SPOTPLAYER_LICENSE_QUEUED", resourceType: "SPOTPLAYER_LICENSE", resourceId: license.id, outcome: "SUCCESS", requestId, changes: { enrollmentId, scopeType: input.scopeType, scopedEntityId } });
      return { license, job, queued: true, idempotent: !createdLicense };
    }
    return { license, job: license.jobs[0] ?? null, queued: false, idempotent: true };
  }

  private async lockJob(jobId: string, workerId: string) {
    const locked = await this.database.licenseJob.updateMany({ where: { id: jobId, status: { in: ["QUEUED", "RETRY"] }, nextAttemptAt: { lte: new Date() } }, data: { status: "RUNNING", lockedAt: new Date(), lockedBy: workerId, attemptCount: { increment: 1 } } });
    return locked.count === 1;
  }

  async processJob(jobId: string) {
    const job = await this.database.licenseJob.findUnique({ where: { id: jobId }, include: { license: { include: { enrollment: { include: { package: { select: { id: true, status: true } } } } } } } });
    if (!job) throw new NotFoundException("License job not found.");
    if (!["QUEUED", "RETRY"].includes(job.status)) return { job, processed: false, reason: "NOT_RUNNABLE" };
    const workerId = `api-${randomUUID()}`;
    if (!(await this.lockJob(jobId, workerId))) return { job, processed: false, reason: "CLAIMED_BY_OTHER_WORKER" };
    const current = await this.database.licenseJob.findUnique({ where: { id: jobId }, include: { license: { include: { enrollment: { include: { package: { select: { id: true, status: true } } } } } } } });
    if (!current) throw new NotFoundException("License job not found.");
    const license = current.license;
    if (license.status === "ACTIVE" && license.providerLicenseId) {
      const completed = await this.database.licenseJob.update({ where: { id: jobId }, data: { status: "SUCCEEDED", lockedAt: null, lockedBy: null, lastErrorCode: null } });
      return { job: completed, processed: true, idempotent: true };
    }
    if (license.enrollment.package.status === "ARCHIVED" || !this.effectiveEnrollment(license.enrollment)) {
      const [failed, updated] = await this.database.$transaction([
        this.database.licenseJob.update({ where: { id: jobId }, data: { status: "FAILED", lockedAt: null, lockedBy: null, lastErrorCode: "ENROLLMENT_INACTIVE" } }),
        this.database.spotPlayerLicense.update({ where: { id: license.id }, data: { status: "ERROR", lastErrorCode: "ENROLLMENT_INACTIVE" } }),
      ]);
      return { job: failed, license: updated, processed: true, error: "ENROLLMENT_INACTIVE" };
    }
    try {
      const result = await this.provider().issueLicense({ licenseId: license.id, enrollmentId: license.enrollmentId, userId: license.enrollment.userId, packageId: license.enrollment.packageId, scopeType: license.scopeType as SpotPlayerScopeType, scopedEntityId: license.scopedEntityId, expiresAt: license.enrollment.expiresAt });
      const [updated, completed] = await this.database.$transaction([
        this.database.spotPlayerLicense.update({ where: { id: license.id }, data: { providerLicenseId: result.providerLicenseId, status: "ACTIVE", issuedAt: result.issuedAt, expiresAt: result.expiresAt, revokedAt: null, lastErrorCode: null } }),
        this.database.licenseJob.update({ where: { id: jobId }, data: { status: "SUCCEEDED", lockedAt: null, lockedBy: null, lastErrorCode: null } }),
      ]);
      return { job: completed, license: updated, processed: true };
    } catch (error) {
      const errorCode = this.errorCode(error);
      const retryable = current.attemptCount < current.maxAttempts;
      const nextAttemptAt = new Date(Date.now() + Math.min(60 * 60 * 1000, 1000 * 2 ** Math.min(current.attemptCount, 10)));
      const [updatedJob, updatedLicense] = await this.database.$transaction([
        this.database.licenseJob.update({ where: { id: jobId }, data: { status: retryable ? "RETRY" : "FAILED", nextAttemptAt, lockedAt: null, lockedBy: null, lastErrorCode: errorCode } }),
        this.database.spotPlayerLicense.update({ where: { id: license.id }, data: { status: "ERROR", lastErrorCode: errorCode } }),
      ]);
      return { job: updatedJob, license: updatedLicense, processed: true, error: errorCode, retryable };
    }
  }

  async processNextJobs(limit = 10) {
    await this.recoverStaleJobs();
    const jobs = await this.database.licenseJob.findMany({ where: { status: { in: ["QUEUED", "RETRY"] }, nextAttemptAt: { lte: new Date() } }, orderBy: [{ nextAttemptAt: "asc" }, { createdAt: "asc" }], take: Math.min(50, Math.max(1, limit)), select: { id: true } });
    const results = [];
    for (const job of jobs) results.push(await this.processJob(job.id));
    return { attempted: results.length, results };
  }

  async recoverStaleJobs(maxAgeMs = 5 * 60_000) {
    const recovered = await this.database.licenseJob.updateMany({ where: { status: "RUNNING", lockedAt: { lt: new Date(Date.now() - maxAgeMs) } }, data: { status: "RETRY", nextAttemptAt: new Date(), lockedAt: null, lockedBy: null, lastErrorCode: "STALE_JOB_RECOVERED" } });
    return { recovered: recovered.count };
  }

  private async licenseOrThrow(id: string) {
    const license = await this.database.spotPlayerLicense.findUnique({ where: { id }, include: { enrollment: { include: { package: { select: { id: true, slug: true, status: true } }, user: { select: { id: true, emailDisplay: true, displayName: true } } } }, jobs: { orderBy: { createdAt: "desc" }, take: 5 } } });
    if (!license) throw new NotFoundException("SpotPlayer license not found.");
    return license;
  }

  async getLicense(id: string) {
    const license = await this.licenseOrThrow(id);
    return this.serializeLicense(license);
  }

  async listLicenses(page = 1, pageSize = 25, status?: string) {
    const safePage = Math.max(1, Math.floor(page));
    const safePageSize = Math.min(100, Math.max(1, Math.floor(pageSize)));
    const where = status ? { status } : {};
    const [licenses, total] = await Promise.all([
      this.database.spotPlayerLicense.findMany({ where, orderBy: { updatedAt: "desc" }, skip: (safePage - 1) * safePageSize, take: safePageSize, include: { enrollment: { include: { package: { select: { id: true, slug: true } }, user: { select: { id: true, emailDisplay: true, displayName: true } } } }, jobs: { orderBy: { createdAt: "desc" }, take: 1 } } }),
      this.database.spotPlayerLicense.count({ where }),
    ]);
    return { items: licenses.map((license) => this.serializeLicense(license)), page: safePage, pageSize: safePageSize, total };
  }

  async listLicensesForUser(userId: string, page = 1, pageSize = 25) {
    const safePage = Math.max(1, Math.floor(page));
    const safePageSize = Math.min(100, Math.max(1, Math.floor(pageSize)));
    const where = { enrollment: { userId } };
    const [licenses, total] = await Promise.all([
      this.database.spotPlayerLicense.findMany({ where, orderBy: { updatedAt: "desc" }, skip: (safePage - 1) * safePageSize, take: safePageSize, include: { enrollment: { include: { package: { select: { id: true, slug: true } } } }, jobs: { orderBy: { createdAt: "desc" }, take: 1 } } }),
      this.database.spotPlayerLicense.count({ where }),
    ]);
    return { items: licenses.map((license) => this.serializeLicense(license)), page: safePage, pageSize: safePageSize, total };
  }

  private serializeLicense(license: any) {
    return { id: license.id, enrollmentId: license.enrollmentId, scopeType: license.scopeType, scopedEntityId: license.scopedEntityId, providerLicenseId: license.providerLicenseId, status: license.status, issuedAt: license.issuedAt, expiresAt: license.expiresAt, revokedAt: license.revokedAt, lastErrorCode: license.lastErrorCode, enrollment: license.enrollment ? { id: license.enrollment.id, userId: license.enrollment.userId, packageId: license.enrollment.packageId, packageSlug: license.enrollment.package?.slug ?? null, user: license.enrollment.user ? { email: license.enrollment.user.emailDisplay, displayName: license.enrollment.user.displayName } : null, status: license.enrollment.status } : undefined, jobs: license.jobs?.map((job: any) => ({ id: job.id, operation: job.operation, status: job.status, attemptCount: job.attemptCount, maxAttempts: job.maxAttempts, nextAttemptAt: job.nextAttemptAt, lastErrorCode: job.lastErrorCode, updatedAt: job.updatedAt })) ?? [] };
  }

  async retryLicense(id: string, actorUserId: string, requestId: string) {
    const license = await this.licenseOrThrow(id);
    if (license.status === "ACTIVE" && license.providerLicenseId && !license.revokedAt) return { license: this.serializeLicense(license), queued: false, idempotent: true };
    const latest = license.jobs.find((job: any) => job.operation === "ISSUE");
    const job = latest && ["FAILED", "RETRY", "CANCELLED"].includes(latest.status)
      ? await this.database.licenseJob.update({ where: { id: latest.id }, data: { status: "QUEUED", attemptCount: 0, nextAttemptAt: new Date(), lockedAt: null, lockedBy: null, lastErrorCode: null } })
      : await this.queueIssue(license.id);
    const updated = await this.database.spotPlayerLicense.update({ where: { id }, data: { status: "PENDING", revokedAt: null, lastErrorCode: null }, include: { jobs: { orderBy: { createdAt: "desc" }, take: 5 } } });
    await this.auditService.record({ actorUserId, actorType: "ADMIN", action: "SPOTPLAYER_LICENSE_RETRIED", resourceType: "SPOTPLAYER_LICENSE", resourceId: id, outcome: "SUCCESS", requestId, changes: { jobId: job.id } });
    return { license: this.serializeLicense(updated), job, queued: true };
  }

  async revokeLicense(id: string, actorUserId: string, requestId: string) {
    const license = await this.licenseOrThrow(id);
    if (license.status === "REVOKED") return { license: this.serializeLicense(license), idempotent: true };
    if (license.providerLicenseId) await this.provider().revokeLicense(license.providerLicenseId);
    const updated = await this.database.spotPlayerLicense.update({ where: { id }, data: { status: "REVOKED", revokedAt: new Date(), lastErrorCode: null }, include: { enrollment: true, jobs: { orderBy: { createdAt: "desc" }, take: 5 } } });
    await this.auditService.record({ actorUserId, actorType: "ADMIN", action: "SPOTPLAYER_LICENSE_REVOKED", resourceType: "SPOTPLAYER_LICENSE", resourceId: id, outcome: "SUCCESS", requestId });
    return { license: this.serializeLicense(updated) };
  }

  async renewLicense(id: string, input: LicenseRenewDto, actorUserId: string, requestId: string) {
    const license = await this.licenseOrThrow(id);
    if (!license.providerLicenseId) throw new ConflictException("The license has not been issued yet.");
    if (!this.effectiveEnrollment(license.enrollment)) throw new ForbiddenException("The enrollment is not active.");
    const requestedExpiry = input.expiresAt ? new Date(input.expiresAt) : null;
    if (requestedExpiry && (!Number.isFinite(requestedExpiry.getTime()) || requestedExpiry <= new Date())) throw new BadRequestException("License expiry must be a future date.");
    const expiresAt = requestedExpiry ?? license.enrollment.expiresAt;
    const result = await this.provider().renewLicense(license.providerLicenseId, expiresAt);
    const updated = await this.database.spotPlayerLicense.update({ where: { id }, data: { status: "ACTIVE", expiresAt: result.expiresAt, revokedAt: null, lastErrorCode: null }, include: { enrollment: true, jobs: { orderBy: { createdAt: "desc" }, take: 5 } } });
    await this.auditService.record({ actorUserId, actorType: "ADMIN", action: "SPOTPLAYER_LICENSE_RENEWED", resourceType: "SPOTPLAYER_LICENSE", resourceId: id, outcome: "SUCCESS", requestId, changes: { expiresAt: result.expiresAt } });
    return { license: this.serializeLicense(updated) };
  }

  async playbackForEnrollmentLesson(userId: string, enrollmentId: string, lessonId: string) {
    const enrollment = await this.database.enrollment.findFirst({ where: { id: enrollmentId, userId }, select: { id: true, userId: true, packageId: true, status: true, startsAt: true, expiresAt: true, package: { select: { status: true } } } });
    if (!enrollment || enrollment.package.status === "ARCHIVED" || !this.effectiveEnrollment(enrollment)) throw new ForbiddenException("The enrollment is not active.");
    const lesson = await this.database.lesson.findFirst({ where: { id: lessonId, status: "PUBLISHED", course: { status: "PUBLISHED", packages: { some: { packageId: enrollment.packageId } } } }, select: { id: true } });
    if (!lesson) throw new NotFoundException("Learning resource not found.");
    const requested = await this.requestLicense(enrollmentId, { scopeType: "LESSON", scopedEntityId: lessonId });
    const license = await this.database.spotPlayerLicense.findUnique({ where: { id: requested.license.id } });
    if (!license) throw new NotFoundException("SpotPlayer license not found.");
    const available = license.status === "ACTIVE" && Boolean(license.providerLicenseId) && !license.revokedAt && (!license.expiresAt || license.expiresAt > new Date());
    if (!available) return { provider: this.environment.spotPlayerProviderCode, status: license.status, available: false, licenseId: license.id, jobId: requested.job?.id ?? null, playerToken: null, playerUrl: null, issuedAt: license.issuedAt, expiresAt: license.expiresAt, integration: "PHASE_10" };
    const session = await this.provider().createPlaybackSession({ providerLicenseId: license.providerLicenseId!, userId, lessonId });
    return { provider: this.environment.spotPlayerProviderCode, status: license.status, available: true, licenseId: license.id, jobId: requested.job?.id ?? null, playerToken: session.playerToken, playerUrl: session.playerUrl, issuedAt: license.issuedAt, expiresAt: session.expiresAt ?? license.expiresAt, integration: "PHASE_10" };
  }

  providerStatus() {
    return { code: this.environment.spotPlayerProviderCode, apiBaseUrlConfigured: Boolean(this.environment.spotPlayerApiBaseUrl), credentialsConfigured: this.environment.spotPlayerProviderCode === "offline" ? false : Boolean(this.environment.spotPlayerApiKey), productionReady: this.environment.spotPlayerProviderCode !== "offline" && Boolean(this.environment.spotPlayerApiBaseUrl && this.environment.spotPlayerApiKey), limitation: this.environment.spotPlayerProviderCode === "offline" ? "Offline adapter is for development and tests only; select and configure the official SpotPlayer plan/API before production." : null };
  }
}
