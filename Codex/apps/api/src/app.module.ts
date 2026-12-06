import { Module } from "@nestjs/common";
import { HealthController } from "./health/health.controller.js";
import { DatabaseModule } from "./database/database.module.js";
import { AuditModule } from "./audit/audit.module.js";
import { AuthModule } from "./auth/auth.module.js";
import { CatalogModule } from "./catalog/catalog.module.js";

@Module({
  imports: [DatabaseModule, AuditModule, AuthModule, CatalogModule],
  controllers: [HealthController],
})
export class AppModule {}
