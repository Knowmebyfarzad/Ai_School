import { randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { ConflictException, ForbiddenException, Injectable, NotFoundException, Optional, UnauthorizedException } from "@nestjs/common";
import type { Request } from "express";
import { DatabaseService } from "../database/database.service.js";
import { sha256Hex } from "../common/data-integrity.js";
import { loadEnvironment } from "../config/environment.js";
import { signJwt, verifyJwt } from "./jwt.js";
import { hashPassword, verifyPassword } from "./password-hasher.js";
import type { AuthenticatedUser, SafeUser } from "./auth.types.js";
import { DomainException } from "../common/domain-exception.js";
import { NotificationService } from "../common/notification.service.js";

const normalizeEmail = (email: string) => email.trim().toLocaleLowerCase("en-US");
const DUMMY_PASSWORD_HASH = "pbkdf2_sha256$600000$QkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkI$Yua3J6B20nylGb6Ivq1X5sFWp7DsV0enE70kjJ3crXU";

const cookieValue = (request: Request, name: string) => {
  const header = request.header("cookie") ?? "";
  const match = header.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  if (!match) return undefined;
  try { return decodeURIComponent(match.slice(name.length + 1)); } catch { return undefined; }
};

const bearerValue = (request: Request) => {
  const authorization = request.header("authorization")?.trim();
  const match = authorization ? /^Bearer\s+([^\s]+)$/i.exec(authorization) : undefined;
  return match?.[1];
};

const secureEqual = (left: string, right: string) => {
  const leftBuffer = Buffer.from(left, "ascii");
  const rightBuffer = Buffer.from(right, "ascii");
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
};

const accessFor = (user: any): { roles: string[]; permissions: string[] } => {
  const userRoles = user.userRoles ?? [];
  return {
    roles: Array.from(new Set<string>(userRoles.map(({ role }: any) => String(role.code)))),
    permissions: Array.from(new Set<string>(userRoles.flatMap(({ role }: any) => role.permissions.map(({ permission }: any) => String(permission.code))))),
  };
};

const safeUser = (user: any): SafeUser => ({
  id: user.id,
  email: user.emailDisplay,
  displayName: user.displayName,
  status: user.status,
  preferredLocaleCode: user.preferredLocaleCode,
  ...accessFor(user),
});

const accessInclude = {
  userRoles: {
    include: {
      role: { include: { permissions: { include: { permission: true } } } },
    },
  },
};

@Injectable()
export class AuthService {
  private readonly environment = loadEnvironment();

  constructor(private readonly database: DatabaseService, @Optional() private readonly notification?: NotificationService) {}

  private accessToken(user: SafeUser, sessionId: string) {
    const expiresAt = new Date(Date.now() + this.environment.accessTokenTtlSeconds * 1000);
    const token = signJwt({
      iss: this.environment.jwtIssuer,
      aud: this.environment.jwtAudience,
      sub: user.id,
      sid: sessionId,
      jti: randomUUID(),
      typ: "access",
      exp: Math.floor(expiresAt.getTime() / 1000),
      roles: user.roles,
      permissions: user.permissions,
    }, this.environment.jwtAccessSecret);
    return { token, expiresAt };
  }

  private refreshToken(userId: string, sessionId: string) {
    const jti = randomUUID();
    const expiresAt = new Date(Date.now() + this.environment.refreshTokenTtlSeconds * 1000);
    return { ...this.refreshTokenWithJti(userId, sessionId, jti, expiresAt), jti, expiresAt };
  }

  private refreshTokenWithJti(userId: string, sessionId: string, jti: string, expiresAt: Date) {
    const token = signJwt({
      iss: this.environment.jwtIssuer,
      aud: this.environment.jwtAudience,
      sub: userId,
      sid: sessionId,
      jti,
      typ: "refresh",
      exp: Math.floor(expiresAt.getTime() / 1000),
    }, this.environment.jwtRefreshSecret);
    return { token };
  }

  private tokensFor(user: SafeUser, sessionId: string) {
    const access = this.accessToken(user, sessionId);
    const refresh = this.refreshToken(user.id, sessionId);
    return {
      accessToken: access.token,
      accessTokenExpiresAt: access.expiresAt,
      refreshToken: refresh.token,
      refreshTokenJti: refresh.jti,
      refreshTokenExpiresAt: refresh.expiresAt,
    };
  }

  async checkEmail(email: string) {
    const emailNormalized = normalizeEmail(email);
    const existing = await this.database.user.findUnique({
      where: { emailNormalized },
      select: { id: true },
    });
    return { exists: Boolean(existing) };
  }

  async register(input: { email: string; password: string; displayName?: string }, requestId: string, ipSummary?: string) {
    const emailNormalized = normalizeEmail(input.email);
    const existing = await this.database.user.findUnique({ where: { emailNormalized } });
    if (existing) throw new ConflictException("An account with this email already exists.");
    const passwordHash = await hashPassword(input.password);
    const verificationToken = randomBytes(32).toString("base64url");
    const user = await this.database.$transaction(async (transaction) => {
      const created = await transaction.user.create({
        data: { emailNormalized, emailDisplay: input.email.trim(), passwordHash, displayName: input.displayName?.trim() || null, status: "PENDING_VERIFICATION" },
      });
      await transaction.emailVerificationToken.create({
        data: {
          userId: created.id,
          tokenHash: sha256Hex(verificationToken),
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          contextSummary: "registration",
        },
      });
      await transaction.securityEvent.create({ data: { userId: created.id, eventType: "REGISTRATION", outcome: "SUCCESS", requestId, ipSummary } });
      return created;
    });
    await this.notification?.sendVerificationEmail(user.emailDisplay, verificationToken);
    return { ...safeUser(user), verificationToken };
  }

  async login(input: { email: string; password: string }, requestId: string, ipSummary?: string, userAgentSummary?: string) {
    const emailNormalized = normalizeEmail(input.email);
    const user = await this.database.user.findUnique({ where: { emailNormalized }, include: accessInclude });
    const valid = user ? await verifyPassword(input.password, user.passwordHash) : await verifyPassword(input.password, DUMMY_PASSWORD_HASH);
    if (user && valid && user.status === "PENDING_VERIFICATION" && !user.emailVerifiedAt) {
      await this.database.securityEvent.create({ data: { userId: user.id, eventType: "LOGIN", outcome: "FAILED", requestId, ipSummary, detailJson: JSON.stringify({ code: "EMAIL_NOT_VERIFIED" }) } });
      throw new DomainException("EMAIL_NOT_VERIFIED", "Invalid email or password. Email is not verified; request a new verification link.", 403, { canResendVerification: true });
    }
    if (!user || !valid || user.status !== "ACTIVE" || !user.emailVerifiedAt) {
      await this.database.securityEvent.create({ data: { userId: user?.id, eventType: "LOGIN", outcome: "FAILED", requestId, ipSummary } });
      throw new UnauthorizedException("Invalid email or password.");
    }
    const publicUser = safeUser(user);
    const sessionId = randomUUID();
    const tokens = this.tokensFor(publicUser, sessionId);
    const session = await this.database.$transaction(async (transaction) => {
      const created = await transaction.session.create({
        data: {
          id: sessionId,
          userId: user.id,
          refreshTokenHash: sha256Hex(tokens.refreshToken),
          refreshJti: tokens.refreshTokenJti,
          expiresAt: tokens.refreshTokenExpiresAt,
          ipSummary,
          userAgentSummary,
        },
      });
      await transaction.securityEvent.create({ data: { userId: user.id, eventType: "LOGIN", outcome: "SUCCESS", requestId, ipSummary } });
      return created;
    });
    return { ...tokens, user: publicUser, sessionId: session.id };
  }

  async verifyEmail(token: string, requestId: string, ipSummary?: string) {
    const record = await this.database.emailVerificationToken.findUnique({ where: { tokenHash: sha256Hex(token) }, include: { user: { select: { status: true, emailVerifiedAt: true } } } });
    if (!record) throw new UnauthorizedException("Verification token is invalid or expired.");
    if (record.usedAt && record.user.emailVerifiedAt) return { status: "already_verified" };
    if (record.invalidatedAt || record.expiresAt <= new Date()) throw new UnauthorizedException("Verification token is invalid or expired.");
    const now = new Date();
    const updated = await this.database.$transaction(async (transaction) => {
      const consumed = await transaction.emailVerificationToken.updateMany({ where: { id: record.id, usedAt: null, invalidatedAt: null }, data: { usedAt: now } });
      if (consumed.count !== 1) return false;
      await transaction.user.update({ where: { id: record.userId }, data: { status: "ACTIVE", emailVerifiedAt: now } });
      await transaction.securityEvent.create({ data: { userId: record.userId, eventType: "EMAIL_VERIFIED", outcome: "SUCCESS", requestId, ipSummary } });
      return true;
    });
    if (!updated) throw new UnauthorizedException("Verification token is invalid or expired.");
    return { status: "verified" };
  }

  async resendVerification(email: string, requestId: string, ipSummary?: string) {
    const user = await this.database.user.findUnique({ where: { emailNormalized: normalizeEmail(email) } });
    if (!user || user.emailVerifiedAt || user.status !== "PENDING_VERIFICATION") return { accepted: true };
    const token = randomBytes(32).toString("base64url");
    await this.database.$transaction(async (transaction) => {
      await transaction.emailVerificationToken.updateMany({ where: { userId: user.id, usedAt: null, invalidatedAt: null }, data: { invalidatedAt: new Date() } });
      await transaction.emailVerificationToken.create({ data: { userId: user.id, tokenHash: sha256Hex(token), expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), contextSummary: "resend" } });
      await transaction.securityEvent.create({ data: { userId: user.id, eventType: "EMAIL_VERIFICATION_RESENT", outcome: "SUCCESS", requestId, ipSummary } });
    });
    await this.notification?.sendVerificationEmail(user.emailDisplay, token);
    return { accepted: true, verificationToken: token };
  }

  async correctPendingEmail(input: { currentEmail: string; newEmail: string; password: string }, requestId: string, ipSummary?: string) {
    const current = await this.database.user.findUnique({ where: { emailNormalized: normalizeEmail(input.currentEmail) } });
    if (!current || current.status !== "PENDING_VERIFICATION" || current.emailVerifiedAt || !(await verifyPassword(input.password, current.passwordHash))) throw new UnauthorizedException("Invalid email or password.");
    const emailNormalized = normalizeEmail(input.newEmail);
    const conflict = await this.database.user.findUnique({ where: { emailNormalized }, select: { id: true } });
    if (conflict) throw new ConflictException("An account with this email already exists.");
    const verificationToken = randomBytes(32).toString("base64url");
    await this.database.$transaction(async (transaction) => {
      await transaction.user.update({ where: { id: current.id }, data: { emailNormalized, emailDisplay: input.newEmail.trim() } });
      await transaction.emailVerificationToken.updateMany({ where: { userId: current.id, usedAt: null, invalidatedAt: null }, data: { invalidatedAt: new Date() } });
      await transaction.emailVerificationToken.create({ data: { userId: current.id, tokenHash: sha256Hex(verificationToken), expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), contextSummary: "email-correction" } });
      await transaction.securityEvent.create({ data: { userId: current.id, eventType: "PENDING_EMAIL_CORRECTED", outcome: "SUCCESS", requestId, ipSummary } });
    });
    await this.notification?.sendVerificationEmail(input.newEmail.trim(), verificationToken);
    return { accepted: true, verificationToken };
  }

  async requestPasswordReset(email: string, requestId: string, ipSummary?: string) {
    const user = await this.database.user.findUnique({ where: { emailNormalized: normalizeEmail(email) } });
    if (!user || user.status === "DISABLED") return { accepted: true };
    const token = randomBytes(32).toString("base64url");
    await this.database.$transaction(async (transaction) => {
      await transaction.passwordRecoveryToken.updateMany({ where: { userId: user.id, usedAt: null, invalidatedAt: null }, data: { invalidatedAt: new Date() } });
      await transaction.passwordRecoveryToken.create({ data: { userId: user.id, tokenHash: sha256Hex(token), expiresAt: new Date(Date.now() + 30 * 60 * 1000), contextSummary: "password-reset" } });
      await transaction.securityEvent.create({ data: { userId: user.id, eventType: "PASSWORD_RESET_REQUESTED", outcome: "SUCCESS", requestId, ipSummary } });
    });
    await this.notification?.sendPasswordResetEmail(user.emailDisplay, token);
    return { accepted: true, recoveryToken: token };
  }

  async resetPassword(token: string, newPassword: string, requestId: string, ipSummary?: string) {
    const record = await this.database.passwordRecoveryToken.findUnique({ where: { tokenHash: sha256Hex(token) } });
    if (!record || record.usedAt || record.invalidatedAt || record.expiresAt <= new Date()) throw new UnauthorizedException("Password reset token is invalid or expired.");
    const passwordHash = await hashPassword(newPassword);
    const now = new Date();
    const updated = await this.database.$transaction(async (transaction) => {
      const consumed = await transaction.passwordRecoveryToken.updateMany({ where: { id: record.id, usedAt: null, invalidatedAt: null }, data: { usedAt: now } });
      if (consumed.count !== 1) return false;
      await transaction.user.update({ where: { id: record.userId }, data: { passwordHash, status: "ACTIVE", emailVerifiedAt: new Date() } });
      await transaction.session.updateMany({ where: { userId: record.userId, revokedAt: null }, data: { revokedAt: now, revokeReason: "PASSWORD_RESET" } });
      await transaction.securityEvent.create({ data: { userId: record.userId, eventType: "PASSWORD_RESET", outcome: "SUCCESS", requestId, ipSummary } });
      return true;
    });
    if (!updated) throw new UnauthorizedException("Password reset token is invalid or expired.");
    return { status: "ok" };
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string, requestId: string) {
    const user = await this.database.user.findUnique({ where: { id: userId } });
    if (!user || !(await verifyPassword(currentPassword, user.passwordHash))) throw new UnauthorizedException("Current password is invalid.");
    const passwordHash = await hashPassword(newPassword);
    const now = new Date();
    await this.database.$transaction([
      this.database.user.update({ where: { id: userId }, data: { passwordHash } }),
      this.database.session.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: now, revokeReason: "PASSWORD_CHANGED" } }),
      this.database.securityEvent.create({ data: { userId, eventType: "PASSWORD_CHANGED", outcome: "SUCCESS", requestId } }),
    ]);
    return { status: "ok" };
  }

  private assertRefreshRequest(request: Request) {
    const csrfCookie = cookieValue(request, this.environment.csrfCookieName);
    const csrfHeader = request.header("x-csrf-token")?.trim();
    if (!csrfCookie || !csrfHeader || !secureEqual(csrfCookie, csrfHeader)) throw new ForbiddenException("CSRF validation failed.");
    const origin = request.header("origin");
    if (origin && origin !== this.environment.appOrigin) throw new ForbiddenException("Origin validation failed.");
  }

  async refresh(request: Request, requestId: string, ipSummary?: string) {
    this.assertRefreshRequest(request);
    const presented = cookieValue(request, this.environment.refreshCookieName);
    if (!presented) throw new UnauthorizedException("Authentication is required.");
    let claims;
    try {
      claims = verifyJwt(presented, this.environment.jwtRefreshSecret, {
        issuer: this.environment.jwtIssuer,
        audience: this.environment.jwtAudience,
        type: "refresh",
        clockSkewSeconds: this.environment.jwtClockSkewSeconds,
      });
    } catch { throw new UnauthorizedException("Authentication is required."); }
    const session = await this.database.session.findUnique({ where: { id: claims.sid }, include: { user: { include: accessInclude } } });
    if (!session || session.userId !== claims.sub || session.user.status !== "ACTIVE" || session.revokedAt || session.expiresAt <= new Date()) throw new UnauthorizedException("Authentication is required.");
    const tokenMatches = session.refreshJti === claims.jti && secureEqual(session.refreshTokenHash, sha256Hex(presented));
    const graceMatches = session.previousRefreshJti === claims.jti
      && Boolean(session.previousRefreshTokenHash)
      && secureEqual(session.previousRefreshTokenHash!, sha256Hex(presented))
      && Boolean(session.refreshGraceUntil && session.refreshGraceUntil > new Date());
    const publicUser = safeUser(session.user);
    if (graceMatches && session.refreshJti) {
      const access = this.accessToken(publicUser, session.id);
      const refresh = this.refreshTokenWithJti(session.userId, session.id, session.refreshJti, session.expiresAt);
      await this.database.securityEvent.create({ data: { userId: session.userId, eventType: "TOKEN_REFRESH_GRACE_REPLAY", outcome: "SUCCESS", requestId, ipSummary } });
      return { accessToken: access.token, accessTokenExpiresAt: access.expiresAt, refreshToken: refresh.token, refreshTokenJti: session.refreshJti, refreshTokenExpiresAt: session.expiresAt, user: publicUser, sessionId: session.id };
    }
    if (!tokenMatches) {
      await this.database.$transaction([
        this.database.session.update({ where: { id: session.id }, data: { revokedAt: new Date(), revokeReason: "REFRESH_TOKEN_REUSE" } }),
        this.database.securityEvent.create({ data: { userId: session.userId, eventType: "REFRESH_TOKEN_REUSE", outcome: "FAILED", requestId, ipSummary } }),
      ]);
      throw new UnauthorizedException("Authentication is required.");
    }
    const tokens = this.tokensFor(publicUser, session.id);
    const rotated = await this.database.$transaction(async (transaction) => {
      const updated = await transaction.session.updateMany({ where: { id: session.id, refreshTokenHash: session.refreshTokenHash }, data: { refreshTokenHash: sha256Hex(tokens.refreshToken), refreshJti: tokens.refreshTokenJti, previousRefreshTokenHash: session.refreshTokenHash, previousRefreshJti: session.refreshJti, refreshGraceUntil: new Date(Date.now() + 10_000), expiresAt: tokens.refreshTokenExpiresAt, lastSeenAt: new Date(), ipSummary } });
      if (updated.count !== 1) {
        const current = await transaction.session.findUnique({ where: { id: session.id } });
        const concurrentGrace = current?.previousRefreshJti === claims.jti
          && Boolean(current.previousRefreshTokenHash)
          && secureEqual(current.previousRefreshTokenHash!, sha256Hex(presented))
          && Boolean(current.refreshGraceUntil && current.refreshGraceUntil > new Date());
        if (concurrentGrace) return "grace" as const;
        await transaction.session.update({ where: { id: session.id }, data: { revokedAt: new Date(), revokeReason: "REFRESH_TOKEN_REUSE" } });
        await transaction.securityEvent.create({ data: { userId: session.userId, eventType: "REFRESH_TOKEN_REUSE", outcome: "FAILED", requestId, ipSummary } });
        return false as const;
      }
      await transaction.securityEvent.create({ data: { userId: session.userId, eventType: "TOKEN_REFRESH", outcome: "SUCCESS", requestId, ipSummary } });
      return true as const;
    });
    if (!rotated) throw new UnauthorizedException("Authentication is required.");
    if (rotated === "grace") {
      const current = await this.database.session.findUnique({ where: { id: session.id } });
      if (!current?.refreshJti) throw new UnauthorizedException("Authentication is required.");
      const access = this.accessToken(publicUser, session.id);
      const refresh = this.refreshTokenWithJti(session.userId, session.id, current.refreshJti, current.expiresAt);
      return { accessToken: access.token, accessTokenExpiresAt: access.expiresAt, refreshToken: refresh.token, refreshTokenJti: current.refreshJti, refreshTokenExpiresAt: current.expiresAt, user: publicUser, sessionId: session.id };
    }
    return { ...tokens, user: publicUser, sessionId: session.id };
  }

  async authenticate(request: Request): Promise<AuthenticatedUser> {
    const queryToken = request.method === "GET" && request.path.includes("/learning/lessons/") && typeof request.query?.token === "string" ? request.query.token : undefined;
    const presented = bearerValue(request) ?? queryToken;
    if (!presented) throw new UnauthorizedException("Authentication is required.");
    let claims;
    try {
      claims = verifyJwt(presented, this.environment.jwtAccessSecret, {
        issuer: this.environment.jwtIssuer,
        audience: this.environment.jwtAudience,
        type: "access",
        clockSkewSeconds: this.environment.jwtClockSkewSeconds,
      });
    } catch { throw new UnauthorizedException("Authentication is required."); }
    const session = await this.database.session.findUnique({ where: { id: claims.sid }, include: { user: { include: accessInclude } } });
    if (!session || session.userId !== claims.sub || session.revokedAt || session.expiresAt <= new Date() || session.user.status !== "ACTIVE") throw new UnauthorizedException("Authentication is required.");
    await this.database.session.updateMany({ where: { id: session.id, lastSeenAt: { lt: new Date(Date.now() - 60_000) } }, data: { lastSeenAt: new Date() } });
    const user = safeUser(session.user);
    return { ...user, sessionId: session.id, accessTokenId: claims.jti };
  }

  async logout(sessionId: string, requestId: string, ipSummary?: string) {
    const session = await this.database.session.findUnique({ where: { id: sessionId } });
    if (!session) return;
    await this.database.$transaction([
      this.database.session.update({ where: { id: sessionId }, data: { revokedAt: new Date(), revokeReason: "LOGOUT" } }),
      this.database.securityEvent.create({ data: { userId: session.userId, eventType: "LOGOUT", outcome: "SUCCESS", requestId, ipSummary } }),
    ]);
  }

  async logoutAll(userId: string, requestId: string, ipSummary?: string) {
    const now = new Date();
    const result = await this.database.$transaction(async (transaction) => {
      const revoked = await transaction.session.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: now, revokeReason: "LOGOUT_ALL" } });
      await transaction.securityEvent.create({ data: { userId, eventType: "LOGOUT_ALL", outcome: "SUCCESS", requestId, ipSummary, detailJson: JSON.stringify({ revokedCount: revoked.count }) } });
      return revoked.count;
    });
    return { status: "ok", revokedCount: result };
  }

  async cleanupExpiredCredentials() {
    const now = new Date();
    const [sessions, recoveryTokens, verificationTokens] = await this.database.$transaction([
      this.database.session.deleteMany({ where: { OR: [{ expiresAt: { lte: now } }, { revokedAt: { not: null }, lastSeenAt: { lte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) } }] } }),
      this.database.passwordRecoveryToken.deleteMany({ where: { OR: [{ expiresAt: { lte: now } }, { usedAt: { not: null } }, { invalidatedAt: { not: null } }] } }),
      this.database.emailVerificationToken.deleteMany({ where: { OR: [{ expiresAt: { lte: now } }, { usedAt: { not: null } }, { invalidatedAt: { not: null } }] } }),
    ]);
    return { sessions: sessions.count, recoveryTokens: recoveryTokens.count, verificationTokens: verificationTokens.count };
  }

  async updateProfile(userId: string, input: { displayName?: string | null; preferredLocaleCode?: string | null }, requestId: string) {
    const user = await this.database.user.findUnique({ where: { id: userId }, select: { id: true } });
    if (!user) throw new NotFoundException("User not found.");
    const preferredLocaleCode = input.preferredLocaleCode === undefined ? undefined : input.preferredLocaleCode?.trim().toLocaleLowerCase("en-US") || null;
    if (preferredLocaleCode) {
      const locale = await this.database.locale.findFirst({ where: { code: preferredLocaleCode, isEnabled: true }, select: { code: true } });
      if (!locale) throw new NotFoundException("The selected language is not available.");
    }
    await this.database.$transaction([
      this.database.user.update({ where: { id: userId }, data: { ...(input.displayName === undefined ? {} : { displayName: input.displayName?.trim() || null }), ...(preferredLocaleCode === undefined ? {} : { preferredLocaleCode }) } }),
      this.database.securityEvent.create({ data: { userId, eventType: "PROFILE_UPDATED", outcome: "SUCCESS", requestId, detailJson: JSON.stringify({ displayNameChanged: input.displayName !== undefined, preferredLocaleChanged: preferredLocaleCode !== undefined }) } }),
    ]);
    return this.getUser(userId);
  }

  private sessionView(session: any) {
    return {
      id: session.id,
      userId: session.userId,
      deviceLabel: session.deviceLabel,
      ipSummary: session.ipSummary,
      userAgentSummary: session.userAgentSummary,
      createdAt: session.createdAt,
      lastSeenAt: session.lastSeenAt,
      expiresAt: session.expiresAt,
      revokedAt: session.revokedAt,
      revokeReason: session.revokeReason,
    };
  }

  async listOwnSessions(userId: string) {
    const sessions = await this.database.session.findMany({ where: { userId }, orderBy: { lastSeenAt: "desc" } });
    return sessions.map((session) => this.sessionView(session));
  }

  async revokeOwnSession(userId: string, sessionId: string, requestId: string) {
    const session = await this.database.session.findFirst({ where: { id: sessionId, userId } });
    if (!session) throw new NotFoundException("Session not found.");
    await this.database.$transaction([
      this.database.session.update({ where: { id: session.id }, data: { revokedAt: new Date(), revokeReason: "USER_REVOKED" } }),
      this.database.securityEvent.create({ data: { userId, eventType: "SESSION_REVOKED", outcome: "SUCCESS", requestId } }),
    ]);
    return { status: "revoked" };
  }

  async listUsers(page = 1, pageSize = 25, search?: string, status?: string) {
    const safePage = Math.max(1, Math.floor(page));
    const safePageSize = Math.min(100, Math.max(1, Math.floor(pageSize)));
    const where: any = {};
    const normalizedSearch = search?.trim();
    if (normalizedSearch) where.OR = [{ emailNormalized: { contains: normalizedSearch.toLocaleLowerCase("en-US") } }, { emailDisplay: { contains: normalizedSearch } }, { displayName: { contains: normalizedSearch } }];
    if (status && ["ACTIVE", "DISABLED", "PENDING_VERIFICATION", "ANONYMIZED"].includes(status)) where.status = status;
    const [users, total] = await Promise.all([
      this.database.user.findMany({ where, include: accessInclude, orderBy: { createdAt: "desc" }, skip: (safePage - 1) * safePageSize, take: safePageSize }),
      this.database.user.count({ where }),
    ]);
    return { items: users.map((user) => safeUser(user)), page: safePage, pageSize: safePageSize, total };
  }

  async getUser(userId: string) {
    const user = await this.database.user.findUnique({ where: { id: userId }, include: accessInclude });
    if (!user) throw new NotFoundException("User not found.");
    return safeUser(user);
  }

  async setUserStatus(userId: string, status: "ACTIVE" | "DISABLED", actorUserId: string, requestId: string) {
    const user = await this.database.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException("User not found.");
    const now = new Date();
    await this.database.$transaction(async (transaction) => {
      await transaction.user.update({ where: { id: userId }, data: { status, disabledAt: status === "DISABLED" ? now : null } });
      if (status === "DISABLED") await transaction.session.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: now, revokeReason: "USER_DISABLED" } });
      await transaction.securityEvent.create({ data: { userId, eventType: "USER_STATUS_CHANGED", outcome: "SUCCESS", requestId, detailJson: JSON.stringify({ actorUserId, status }) } });
    });
    return this.getUser(userId);
  }

  async listUserSessions(userId: string) {
    const user = await this.database.user.findUnique({ where: { id: userId }, select: { id: true } });
    if (!user) throw new NotFoundException("User not found.");
    const sessions = await this.database.session.findMany({ where: { userId }, orderBy: { lastSeenAt: "desc" } });
    return sessions.map((session) => this.sessionView(session));
  }

  async revokeAdminSession(userId: string, sessionId: string, actorUserId: string, requestId: string) {
    const session = await this.database.session.findFirst({ where: { id: sessionId, userId } });
    if (!session) throw new NotFoundException("Session not found.");
    await this.database.$transaction([
      this.database.session.update({ where: { id: session.id }, data: { revokedAt: new Date(), revokeReason: "ADMIN_REVOKED" } }),
      this.database.securityEvent.create({ data: { userId, eventType: "SESSION_ADMIN_REVOKED", outcome: "SUCCESS", requestId, detailJson: JSON.stringify({ actorUserId }) } }),
    ]);
    return { status: "revoked" };
  }

  async assignRole(userId: string, roleCode: string, actorUserId: string, requestId: string) {
    const [user, role] = await Promise.all([
      this.database.user.findUnique({ where: { id: userId }, select: { id: true } }),
      this.database.role.findUnique({ where: { code: roleCode.trim() }, select: { id: true, code: true } }),
    ]);
    if (!user) throw new NotFoundException("User not found.");
    if (!role) throw new NotFoundException("Role not found.");
    await this.database.$transaction([
      this.database.userRole.upsert({ where: { userId_roleId: { userId, roleId: role.id } }, update: { assignedByUserId: actorUserId }, create: { userId, roleId: role.id, assignedByUserId: actorUserId } }),
      this.database.securityEvent.create({ data: { userId, eventType: "ROLE_ASSIGNED", outcome: "SUCCESS", requestId, detailJson: JSON.stringify({ actorUserId, roleCode: role.code }) } }),
    ]);
    return this.getUser(userId);
  }

  async removeRole(userId: string, roleCode: string, actorUserId: string, requestId: string) {
    const role = await this.database.role.findUnique({ where: { code: roleCode.trim() }, select: { id: true, code: true } });
    if (!role) throw new NotFoundException("Role not found.");
    const user = await this.database.user.findUnique({ where: { id: userId }, select: { id: true } });
    if (!user) throw new NotFoundException("User not found.");
    await this.database.$transaction([
      this.database.userRole.deleteMany({ where: { userId, roleId: role.id } }),
      this.database.securityEvent.create({ data: { userId, eventType: "ROLE_REMOVED", outcome: "SUCCESS", requestId, detailJson: JSON.stringify({ actorUserId, roleCode: role.code }) } }),
    ]);
    return this.getUser(userId);
  }

  async listSecurityEvents(userId: string, page = 1, pageSize = 50) {
    const safePage = Math.max(1, Math.floor(page));
    const safePageSize = Math.min(100, Math.max(1, Math.floor(pageSize)));
    const [events, total] = await Promise.all([
      this.database.securityEvent.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, skip: (safePage - 1) * safePageSize, take: safePageSize, select: { id: true, eventType: true, outcome: true, requestId: true, ipSummary: true, detailJson: true, createdAt: true } }),
      this.database.securityEvent.count({ where: { userId } }),
    ]);
    return { items: events, page: safePage, pageSize: safePageSize, total };
  }

  refreshCookieOptions() { return { httpOnly: true, secure: this.environment.sessionSecure, sameSite: this.environment.sessionSameSite, path: "/api/v1/auth", maxAge: this.environment.refreshTokenTtlSeconds * 1000 }; }
  csrfCookieOptions() { return { httpOnly: false, secure: this.environment.sessionSecure, sameSite: this.environment.sessionSameSite, path: "/", maxAge: this.environment.refreshTokenTtlSeconds * 1000 }; }
  csrfToken() { return randomBytes(32).toString("base64url"); }
  refreshCookieName() { return this.environment.refreshCookieName; }
  csrfCookieName() { return this.environment.csrfCookieName; }
}
