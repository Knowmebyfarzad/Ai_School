import { Body, Controller, Get, Param, Patch, Put, Query, Req, Res, UseGuards } from "@nestjs/common";
import type { Request, Response } from "express";
import { currentUser, JwtAuthGuard } from "../auth/auth.guard.js";
import { PermissionsGuard, RequirePermissions } from "../auth/rbac.js";
import { PublicCatalogQueryDto, PublicLocaleQueryDto, PublicSettingQueryDto, UpdateLocaleDto, UpsertPublicSettingDto } from "./public-storefront.dto.js";
import { PublicStorefrontService } from "./public-storefront.service.js";

@Controller("catalog")
export class PublicContentController {
  constructor(private readonly storefront: PublicStorefrontService) {}

  @Get("locales")
  locales() { return this.storefront.listPublicLocales(); }

  @Get("categories")
  categories(@Query() query: PublicLocaleQueryDto) { return this.storefront.listCategories(query.locale); }

  @Get("packages")
  packages(@Query() query: PublicCatalogQueryDto) { return this.storefront.listPackages(query); }

  @Get("packages/:slug")
  package(@Param("slug") slug: string, @Query() query: PublicLocaleQueryDto) { return this.storefront.getPackage(slug, query.locale); }

  @Get("settings")
  settings(@Query() query: PublicSettingQueryDto) { return this.storefront.listPublicSettings(query); }

  @Get("settings/:key")
  setting(@Param("key") key: string, @Query() query: PublicLocaleQueryDto) { return this.storefront.getPublicSetting(key, query.locale); }
}

@Controller("admin/public")
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions("settings.manage")
export class AdminPublicContentController {
  constructor(private readonly storefront: PublicStorefrontService) {}

  @Get("locales")
  locales() { return this.storefront.listAdminLocales(); }

  @Patch("locales/:code")
  updateLocale(@Param("code") code: string, @Body() body: UpdateLocaleDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    return this.storefront.updateLocale(code, body, currentUser(request)!.id, response.locals.requestId);
  }

  @Get("settings")
  settings() { return this.storefront.listAdminSettings(); }

  @Put("settings/:key")
  upsertSetting(@Param("key") key: string, @Body() body: UpsertPublicSettingDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    return this.storefront.upsertSetting({ ...body, key }, currentUser(request)!.id, response.locals.requestId);
  }
}
