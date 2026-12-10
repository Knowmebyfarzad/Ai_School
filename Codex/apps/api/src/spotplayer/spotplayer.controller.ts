import { Body, Controller, Get, Param, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import type { Request, Response } from "express";
import { JwtAuthGuard, currentUser } from "../auth/auth.guard.js";
import { PermissionsGuard, RequirePermissions } from "../auth/rbac.js";
import { LicenseListQueryDto, LicenseRenewDto, ProcessLicenseJobsDto } from "./spotplayer.dto.js";
import { SpotPlayerService } from "./spotplayer.service.js";

@Controller("admin/spotplayer")
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AdminSpotPlayerController {
  constructor(private readonly spotPlayer: SpotPlayerService) {}

  @Get("provider")
  @RequirePermissions("payments.read")
  provider() { return this.spotPlayer.providerStatus(); }

  @Get("licenses")
  @RequirePermissions("users.read")
  licenses(@Query() query: LicenseListQueryDto) { return this.spotPlayer.listLicenses(query.page, query.pageSize, query.status); }

  @Get("licenses/:id")
  @RequirePermissions("users.read")
  license(@Param("id") id: string) { return this.spotPlayer.getLicense(id); }

  @Post("licenses/:id/retry")
  @RequirePermissions("settings.manage")
  retry(@Param("id") id: string, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.spotPlayer.retryLicense(id, currentUser(request)!.id, response.locals.requestId); }

  @Post("licenses/:id/revoke")
  @RequirePermissions("settings.manage")
  revoke(@Param("id") id: string, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.spotPlayer.revokeLicense(id, currentUser(request)!.id, response.locals.requestId); }

  @Post("licenses/:id/renew")
  @RequirePermissions("settings.manage")
  renew(@Param("id") id: string, @Body() body: LicenseRenewDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.spotPlayer.renewLicense(id, body, currentUser(request)!.id, response.locals.requestId); }

  @Post("jobs/process")
  @RequirePermissions("settings.manage")
  process(@Body() body: ProcessLicenseJobsDto) { return this.spotPlayer.processNextJobs(body.limit); }
}
