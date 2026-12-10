import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller.js";
import { AdminUsersController } from "./admin-users.controller.js";
import { AuthService } from "./auth.service.js";
import { SessionGuard } from "./auth.guard.js";
import { PermissionsGuard, RolesGuard } from "./rbac.js";
import { AuthRateLimitGuard } from "./auth-rate-limit.guard.js";
import { NotificationService } from "../common/notification.service.js";
import { AuthMaintenanceWorker } from "./auth-maintenance.worker.js";

@Module({ controllers: [AuthController, AdminUsersController], providers: [AuthService, SessionGuard, PermissionsGuard, RolesGuard, AuthRateLimitGuard, NotificationService, AuthMaintenanceWorker], exports: [AuthService, SessionGuard, PermissionsGuard, RolesGuard, AuthRateLimitGuard, NotificationService] })
export class AuthModule {}
