import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { Type } from "class-transformer";
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from "class-validator";
import { JwtAuthGuard } from "../auth/auth.guard.js";
import { PermissionsGuard, RequirePermissions } from "../auth/rbac.js";
import { AuditService } from "./audit.service.js";

class AuditLogQueryDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) pageSize = 50;
  @IsOptional() @IsString() @MaxLength(100) action?: string;
  @IsOptional() @IsString() @MaxLength(100) resourceType?: string;
  @IsOptional() @IsString() @MaxLength(80) actorUserId?: string;
  @IsOptional() @IsIn(["SUCCESS", "FAILED", "DENIED"]) outcome?: string;
}

@Controller("admin/audit-logs")
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AuditController {
  constructor(private readonly audit: AuditService) {}

  @Get()
  @RequirePermissions("audit.read")
  list(@Query() query: AuditLogQueryDto) { return this.audit.list(query); }
}
