import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import type { Request } from "express";
import { AuthService } from "./auth.service.js";
import type { AuthenticatedUser } from "./auth.types.js";

export const currentUser = (request: Request) => (request as Request & { user?: AuthenticatedUser }).user;

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    (request as Request & { user?: AuthenticatedUser }).user = await this.auth.authenticate(request);
    return true;
  }
}

/** Compatibility alias for controllers that adopted the Phase 5 foundation. */
export const SessionGuard = JwtAuthGuard;
