import { Body, Controller, Delete, Get, Param, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import type { Request, Response } from "express";
import { JwtAuthGuard, currentUser } from "../auth/auth.guard.js";
import { PermissionsGuard, RequirePermissions } from "../auth/rbac.js";
import { AddCartItemDto, CheckoutDto, OrderListQueryDto, PaymentCallbackDto, PaymentReconcileDto, SalesReportQueryDto } from "./commerce.dto.js";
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

  @Post("orders/:id/payments/retry")
  retryPayment(@Param("id") id: string, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.commerce.retryPayment(currentUser(request)!.id, id, response.locals.requestId); }

  @Post("cart/merge-guest")
  mergeGuestCart(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    return this.commerce.mergeGuestCart(currentUser(request)!.id, guestCartCookie(request), response.locals.requestId);
  }
}

const guestCartCookie = (request: Request) => {
  const header = request.header("cookie") ?? "";
  const match = header.split(";").map((part) => part.trim()).find((part) => part.startsWith("ai_school_guest_cart="));
  if (!match) return undefined;
  try { return decodeURIComponent(match.slice("ai_school_guest_cart=".length)); } catch { return undefined; }
};

@Controller("guest-cart")
export class GuestCommerceController {
  constructor(private readonly commerce: CommerceService) {}

  @Get()
  cart(@Req() request: Request) { return this.commerce.getGuestCart(guestCartCookie(request)); }

  @Post("items")
  add(@Body() body: AddCartItemDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const token = guestCartCookie(request) ?? this.commerce.guestToken();
    if (!guestCartCookie(request)) response.cookie("ai_school_guest_cart", token, this.commerce.guestCookieOptions());
    return this.commerce.addGuestCartItem(token, body);
  }

  @Delete("items/:packageId")
  remove(@Param("packageId") packageId: string, @Req() request: Request) {
    const token = guestCartCookie(request);
    return token ? this.commerce.removeGuestCartItem(token, packageId) : this.commerce.getGuestCart();
  }

  @Delete()
  clear(@Req() request: Request) {
    const token = guestCartCookie(request);
    return token ? this.commerce.clearGuestCart(token) : this.commerce.getGuestCart();
  }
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

  @Post("reconcile")
  @RequirePermissions("payments.reconcile")
  reconcile(@Body() body: PaymentReconcileDto, @Res({ passthrough: true }) response: Response) { return this.commerce.reconcilePayment(body.attemptId, response.locals.requestId); }

  @Post("reconcile-pending")
  @RequirePermissions("payments.reconcile")
  reconcilePending(@Res({ passthrough: true }) response: Response) { return this.commerce.reconcilePendingPayments(50, response.locals.requestId); }
}
