import { Module } from "@nestjs/common";
import { HealthController } from "./health/health.controller.js";
import { DatabaseModule } from "./database/database.module.js";
import { AuditModule } from "./audit/audit.module.js";
import { AuthModule } from "./auth/auth.module.js";
import { CatalogModule } from "./catalog/catalog.module.js";
import { LearningModule } from "./learning/learning.module.js";
import { CommerceModule } from "./commerce/commerce.module.js";
import { SpotPlayerModule } from "./spotplayer/spotplayer.module.js";

@Module({
  imports: [DatabaseModule, AuditModule, AuthModule, CatalogModule, SpotPlayerModule, LearningModule, CommerceModule],
  controllers: [HealthController],
})
export class AppModule {}
