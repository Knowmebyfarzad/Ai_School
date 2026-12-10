import { Body, Controller, Delete, Get, Param, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import type { Request, Response } from "express";
import { JwtAuthGuard, currentUser } from "../auth/auth.guard.js";
import { PermissionsGuard, RequirePermissions } from "../auth/rbac.js";
import { AddCartItemDto, CheckoutDto, OrderListQueryDto, PaymentCallbackDto, SalesReportQueryDto } from "./commerce.dto.js";
import { CommerceService } from "./commerce.service.js";

@Controller("me")
@UseGuards(JwtAuthGuard)
export class CommerceController {
  constructor(private readonly commerce: CommerceService) {}

  @Get("cart")
  cart(@Req() request: Request) { return this.commerce.getCart(currentUser(request)!.id); }

  @Post("cart/items")
  addCartItem(@Body() body: AddCartItemDto, @Req() request: Request) { return this.commerce.addCartItem(currentUser(request)!.id, body); }

  @Delete("cart/items/:packageId")
  removeCartItem(@Param("packageId") packageId: string, @Req() request: Request) { return this.commerce.removeCartItem(currentUser(request)!.id, packageId); }

  @Delete("cart")
  clearCart(@Req() request: Request) { return this.commerce.clearCart(currentUser(request)!.id); }

  @Post("checkout")
  checkout(@Body() body: CheckoutDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.commerce.checkout(currentUser(request)!.id, body, response.locals.requestId); }

  @Get("orders/:id")
  order(@Param("id") id: string, @Req() request: Request) { return this.commerce.getOrder(currentUser(request)!.id, id); }
}

@Controller("payments")
export class PaymentCallbackController {
  constructor(private readonly commerce: CommerceService) {}

  @Post(":providerCode/callback")
  callback(@Param("providerCode") providerCode: string, @Body() body: PaymentCallbackDto, @Res({ passthrough: true }) response: Response) { return this.commerce.verifyCallback(providerCode, body, response.locals.requestId); }

  @Get(":providerCode/callback")
  callbackQuery(@Param("providerCode") providerCode: string, @Query() query: PaymentCallbackDto, @Res({ passthrough: true }) response: Response) { return this.commerce.verifyCallback(providerCode, query, response.locals.requestId); }
}

@Controller("admin/orders")
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AdminOrdersController {
  constructor(private readonly commerce: CommerceService) {}

  @Get()
  @RequirePermissions("orders.read")
  orders(@Query() query: OrderListQueryDto) { return this.commerce.listAdminOrders(query); }

  @Get(":id")
  @RequirePermissions("orders.read")
  order(@Param("id") id: string) { return this.commerce.adminOrder(id); }
}

@Controller("admin/reports")
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AdminReportsController {
  constructor(private readonly commerce: CommerceService) {}

  @Get("sales")
  @RequirePermissions("orders.read")
  sales(@Query() query: SalesReportQueryDto) { return this.commerce.salesReport(query); }

  @Get("sales.csv")
  @RequirePermissions("orders.read")
  async salesCsv(@Query() query: SalesReportQueryDto, @Res() response: Response) { response.type("text/csv").setHeader("Content-Disposition", "attachment; filename=ai-school-sales.csv"); response.send(await this.commerce.salesCsv(query)); }
}

@Controller("admin/payments")
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AdminPaymentsController {
  constructor(private readonly commerce: CommerceService) {}

  @Get("provider")
  @RequirePermissions("payments.read")
  provider() { return this.commerce.providerStatus(); }
}
