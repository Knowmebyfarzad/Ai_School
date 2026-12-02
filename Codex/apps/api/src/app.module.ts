import { Module } from "@nestjs/common";
import { HealthController } from "./health/health.controller.js";
import { DatabaseModule } from "./database/database.module.js";
import { AuditModule } from "./audit/audit.module.js";

@Module({
  imports: [DatabaseModule, AuditModule],
  controllers: [HealthController],
})
export class AppModule {}
