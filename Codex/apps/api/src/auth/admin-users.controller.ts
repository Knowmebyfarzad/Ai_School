import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import type { Request, Response } from "express";
import { AuthService } from "./auth.service.js";
import { RoleDto, StatusUpdateDto } from "./auth.dto.js";
import { JwtAuthGuard, currentUser } from "./auth.guard.js";
import { PermissionsGuard, RequirePermissions } from "./rbac.js";

@Controller("admin/users")
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AdminUsersController {
  constructor(private readonly auth: AuthService) {}

  @Get()
  @RequirePermissions("users.read")
  list(@Query("page") page: string, @Query("pageSize") pageSize: string, @Query("search") search: string, @Query("status") status: string) {
    return this.auth.listUsers(Number(page) || 1, Number(pageSize) || 25, search, status);
  }

  @Get(":id")
  @RequirePermissions("users.read")
  get(@Param("id") id: string) { return this.auth.getUser(id); }

  @Patch(":id/status")
  @RequirePermissions("users.status.manage")
  updateStatus(@Param("id") id: string, @Body() body: StatusUpdateDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    return this.auth.setUserStatus(id, body.status, currentUser(request)!.id, response.locals.requestId);
  }

  @Get(":id/sessions")
  @RequirePermissions("sessions.read")
  sessions(@Param("id") id: string) { return this.auth.listUserSessions(id); }

  @Delete(":id/sessions/:sessionId")
  @RequirePermissions("sessions.revoke")
  revokeSession(@Param("id") id: string, @Param("sessionId") sessionId: string, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    return this.auth.revokeAdminSession(id, sessionId, currentUser(request)!.id, response.locals.requestId);
  }

  @Post(":id/roles")
  @RequirePermissions("roles.manage")
  assignRole(@Param("id") id: string, @Body() body: RoleDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    return this.auth.assignRole(id, body.roleCode, currentUser(request)!.id, response.locals.requestId);
  }

  @Delete(":id/roles/:roleCode")
  @RequirePermissions("roles.manage")
  removeRole(@Param("id") id: string, @Param("roleCode") roleCode: string, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    return this.auth.removeRole(id, roleCode, currentUser(request)!.id, response.locals.requestId);
  }

  @Get(":id/security-events")
  @RequirePermissions("audit.read")
  events(@Param("id") id: string, @Query("page") page: string, @Query("pageSize") pageSize: string) {
    return this.auth.listSecurityEvents(id, Number(page) || 1, Number(pageSize) || 50);
  }
}
