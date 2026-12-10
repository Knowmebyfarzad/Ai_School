import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { SpotPlayerModule } from "../spotplayer/spotplayer.module.js";
import { CatalogModule } from "../catalog/catalog.module.js";
import { LearningController, AdminEnrollmentController, AdminLearningController } from "./learning.controller.js";
import { LearningService } from "./learning.service.js";

@Module({ imports: [AuthModule, SpotPlayerModule, CatalogModule], controllers: [LearningController, AdminLearningController, AdminEnrollmentController], providers: [LearningService], exports: [LearningService] })
export class LearningModule {}
