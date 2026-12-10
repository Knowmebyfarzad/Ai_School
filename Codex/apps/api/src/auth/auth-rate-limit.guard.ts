import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import type { CanActivate, ExecutionContext } from "@nestjs/common";
import type { Request } from "express";
import { sha256Hex } from "../common/data-integrity.js";

type Bucket = { count: number; resetAt: number };

/**
 * Protects the CPU-heavy credential and refresh endpoints. The API is a
 * single-writer deployment today; a distributed limiter must replace this
 * process-local map before horizontal scaling.
 */
@Injectable()
export class AuthRateLimitGuard implements CanActivate {
  private readonly buckets = new Map<string, Bucket>();

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    const route = request.path.endsWith("/register") ? "register"
      : request.path.endsWith("/refresh") ? "refresh"
        : request.path.endsWith("/forgot-password") ? "password-recovery"
          : request.path.endsWith("/reset-password") ? "password-reset"
            : request.path.endsWith("/verify-email") ? "email-verification"
                : request.path.endsWith("/resend-verification") ? "verification-resend"
                  : request.path.endsWith("/correct-pending-email") ? "verification-resend"
                : "login";
    const policy = route === "register" ? { limit: 5, windowMs: 15 * 60_000 }
      : route === "refresh" ? { limit: 30, windowMs: 15 * 60_000 }
        : route === "password-recovery" || route === "verification-resend" ? { limit: 5, windowMs: 15 * 60_000 }
          : route === "password-reset" || route === "email-verification" ? { limit: 10, windowMs: 15 * 60_000 }
            : { limit: 10, windowMs: 15 * 60_000 };
    const now = Date.now();
    const ip = request.ip || "unknown";
    const body = request.body as { email?: unknown } | undefined;
    const email = typeof body?.email === "string" ? sha256Hex(body.email.trim().toLocaleLowerCase("en-US")) : "unknown";
    const keys = [`${route}:ip:${ip}`, `${route}:email:${email}`];

    if (this.buckets.size > 10_000) {
      for (const [key, bucket] of this.buckets) if (bucket.resetAt <= now) this.buckets.delete(key);
    }
    for (const key of keys) {
      const bucket = this.buckets.get(key);
      if (!bucket || bucket.resetAt <= now) {
        this.buckets.set(key, { count: 1, resetAt: now + policy.windowMs });
        continue;
      }
      bucket.count += 1;
      if (bucket.count > policy.limit) {
        throw new HttpException("Too many authentication attempts. Try again later.", HttpStatus.TOO_MANY_REQUESTS);
      }
    }
    return true;
  }
}
