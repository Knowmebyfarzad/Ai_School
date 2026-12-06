import { ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { SetMetadata } from "@nestjs/common";
import type { CanActivate, ExecutionContext } from "@nestjs/common";
import type { Request } from "express";
import type { AuthenticatedUser } from "./auth.types.js";

const REQUIRED_PERMISSIONS = "auth.required_permissions";
const REQUIRED_ROLES = "auth.required_roles";

export const RequirePermissions = (...permissions: string[]) => SetMetadata(REQUIRED_PERMISSIONS, permissions);
export const RequireRoles = (...roles: string[]) => SetMetadata(REQUIRED_ROLES, roles);

const requestUser = (request: Request) => (request as Request & { user?: AuthenticatedUser }).user;

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    const required = this.reflector.getAllAndOverride<string[]>(REQUIRED_PERMISSIONS, [context.getHandler(), context.getClass()]);
    if (!required?.length) return true;
    const user = requestUser(context.switchToHttp().getRequest<Request>());
    if (!user) throw new UnauthorizedException("Authentication is required.");
    if (!required.every((permission) => user.permissions.includes(permission))) throw new ForbiddenException("You do not have permission to perform this action.");
    return true;
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    const required = this.reflector.getAllAndOverride<string[]>(REQUIRED_ROLES, [context.getHandler(), context.getClass()]);
    if (!required?.length) return true;
    const user = requestUser(context.switchToHttp().getRequest<Request>());
    if (!user) throw new UnauthorizedException("Authentication is required.");
    if (!required.some((role) => user.roles.includes(role))) throw new ForbiddenException("You do not have the required role.");
    return true;
  }
}
