import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { CatalogService } from "./catalog.service.js";
import { AdminCatalogController, PublicCatalogController } from "./catalog.controller.js";

@Module({ imports: [AuthModule], controllers: [AdminCatalogController, PublicCatalogController], providers: [CatalogService], exports: [CatalogService] })
export class CatalogModule {}
