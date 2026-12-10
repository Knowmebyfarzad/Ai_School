import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { CatalogService } from "./catalog.service.js";
import { AdminCatalogController } from "./catalog.controller.js";
import { AdminPublicContentController, PublicContentController } from "./public-content.controller.js";
import { PublicStorefrontService } from "./public-storefront.service.js";

@Module({ imports: [AuthModule], controllers: [AdminCatalogController, PublicContentController, AdminPublicContentController], providers: [CatalogService, PublicStorefrontService], exports: [CatalogService, PublicStorefrontService] })
export class CatalogModule {}
