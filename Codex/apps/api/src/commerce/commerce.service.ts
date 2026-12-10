import { randomUUID } from "node:crypto";
import { BadRequestException, ConflictException, Injectable, NotFoundException, ServiceUnavailableException } from "@nestjs/common";
import { DatabaseService } from "../database/database.service.js";
import { AuditService } from "../audit/audit.service.js";
import { loadEnvironment } from "../config/environment.js";
import type { AddCartItemDto, CheckoutDto, OrderListQueryDto, PaymentCallbackDto, SalesReportQueryDto } from "./commerce.dto.js";
import { OfflinePaymentProvider } from "./offline-payment.provider.js";
import type { PaymentProvider, VerifyPaymentResult } from "./payment-provider.js";

const cartInclude = { items: { orderBy: { createdAt: "asc" as const }, include: { package: { include: { translations: true } } } } } as const;
const paymentSelect = { id: true, providerCode: true, status: true, requestedAmountToman: true, providerRequestId: true, providerTransactionId: true, failureCode: true, failureDetail: true, createdAt: true, updatedAt: true, transaction: { select: { amountToman: true, verifiedAt: true } } } as const;
const orderInclude = { items: { include: { package: { select: { id: true, slug: true } } } }, payments: { select: paymentSelect } } as const;

const safeDate = (value: string | undefined, name: string) => {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new BadRequestException(`${name} must be a valid date.`);
  return date;
};

const activeEnrollmentWhere = (userId: string, packageId: string) => ({ userId, packageId, status: "ACTIVE", startsAt: { lte: new Date() }, OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] });

@Injectable()
export class CommerceService {
  private readonly environment = loadEnvironment();
  private readonly offlineProvider = new OfflinePaymentProvider(this.environment);

  constructor(private readonly database: DatabaseService, private readonly auditService: AuditService) {}

  private provider(): PaymentProvider {
    if (this.environment.paymentProviderCode === "offline") return this.offlineProvider;
    throw new ServiceUnavailableException("The configured payment provider is not implemented.");
  }

  private async activeCart(userId: string, create = false) {
    const existing = await this.database.cart.findFirst({ where: { userId, status: "ACTIVE" }, orderBy: { createdAt: "asc" }, include: cartInclude });
    if (existing || !create) return existing;
    return this.database.cart.create({ data: { userId, status: "ACTIVE" }, include: cartInclude });
  }

  private packageTitle(item: any) {
    return item.translations.find((translation: any) => translation.localeCode === item.baseLocale)?.title ?? item.translations[0]?.title ?? item.slug;
  }

  private serializeCart(cart: any) {
    if (!cart) return { id: null, status: "EMPTY", items: [], subtotalToman: 0, totalToman: 0, currencyUnit: "TOMAN" };
    const items = cart.items.map(({ package: item, quantity }: any) => ({ packageId: item.id, slug: item.slug, title: this.packageTitle(item), unitPriceToman: item.priceToman, quantity, lineTotalToman: item.priceToman * quantity }));
    const subtotalToman = items.reduce((sum: number, item: any) => sum + item.lineTotalToman, 0);
    return { id: cart.id, status: cart.status, items, subtotalToman, totalToman: subtotalToman, currencyUnit: "TOMAN" };
  }

  async getCart(userId: string) { return this.serializeCart(await this.activeCart(userId)); }

  async addCartItem(userId: string, input: AddCartItemDto) {
    const item = await this.database.package.findUnique({ where: { id: input.packageId }, select: { id: true, status: true, priceToman: true } });
    if (!item || item.status !== "PUBLISHED") throw new NotFoundException("Package is not available for purchase.");
    const enrollment = await this.database.enrollment.findFirst({ where: activeEnrollmentWhere(userId, item.id), select: { id: true } });
    if (enrollment) throw new ConflictException("You already have active access to this package.");
    const cart = await this.activeCart(userId, true);
    await this.database.cartItem.upsert({ where: { cartId_packageId: { cartId: cart!.id, packageId: item.id } }, update: { quantity: 1 }, create: { cartId: cart!.id, packageId: item.id, quantity: 1 } });
    return this.serializeCart(await this.activeCart(userId));
  }

  async removeCartItem(userId: string, packageId: string) {
    const cart = await this.activeCart(userId);
    if (cart) await this.database.cartItem.deleteMany({ where: { cartId: cart.id, packageId } });
    return this.serializeCart(await this.activeCart(userId));
  }

  async clearCart(userId: string) {
    const cart = await this.activeCart(userId);
    if (cart) await this.database.cartItem.deleteMany({ where: { cartId: cart.id } });
    return this.serializeCart(await this.activeCart(userId));
  }

  private safeOrder(order: any) {
    return { id: order.id, orderNumber: order.orderNumber, status: order.status, subtotalToman: order.subtotalToman, discountToman: order.discountToman, totalToman: order.totalToman, currencyUnit: order.currencyUnit, placedAt: order.placedAt, paidAt: order.paidAt, expiresAt: order.expiresAt, createdAt: order.createdAt, items: order.items.map((item: any) => ({ id: item.id, packageId: item.packageId, packageSlug: item.package?.slug, title: item.packageTitleSnapshot, unitPriceToman: item.unitPriceToman, quantity: item.quantity, lineTotalToman: item.lineTotalToman })), payments: (order.payments ?? []).map((payment: any) => ({ ...payment, transaction: payment.transaction ? { amountToman: payment.transaction.amountToman, verifiedAt: payment.transaction.verifiedAt } : null })) };
  }

  private orderNumber() { return `AS-${new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14)}-${randomUUID().slice(0, 8).toUpperCase()}`; }

  async checkout(userId: string, input: CheckoutDto, requestId: string) {
    const idempotencyKey = input.idempotencyKey?.trim() || randomUUID();
    const existing = await this.database.paymentAttempt.findUnique({ where: { idempotencyKey }, include: { order: { include: orderInclude } } });
    if (existing) {
      if (existing.order.userId !== userId) throw new ConflictException("The idempotency key is already in use.");
      const terminal = ["VERIFIED", "FAILED", "CANCELLED", "PAYMENT_FAILED", "PROVIDER_ERROR"].includes(existing.status);
      const replay = !terminal && existing.providerRequestId ? await this.provider().createPayment({ attemptId: existing.id, orderNumber: existing.order.orderNumber, amountToman: existing.order.totalToman, idempotencyKey, callbackUrl: `${this.environment.paymentCallbackBaseUrl}/${existing.providerCode}/callback` }) : null;
      return { order: this.safeOrder(existing.order), payment: { id: existing.id, providerCode: existing.providerCode, status: existing.status, providerRequestId: existing.providerRequestId, redirectUrl: replay?.redirectUrl ?? null, expiresAt: replay?.expiresAt ?? null } };
    }
    const cart = await this.activeCart(userId);
    if (!cart?.items.length) throw new BadRequestException("The cart is empty.");
    for (const cartItem of cart.items) {
      if (cartItem.package.status !== "PUBLISHED") throw new BadRequestException(`Package ${cartItem.package.slug} is no longer available.`);
      const enrollment = await this.database.enrollment.findFirst({ where: activeEnrollmentWhere(userId, cartItem.package.id), select: { id: true } });
      if (enrollment) throw new ConflictException(`You already have active access to ${cartItem.package.slug}.`);
    }
    const subtotalToman = cart.items.reduce((sum, item) => sum + item.package.priceToman * item.quantity, 0);
    if (!Number.isSafeInteger(subtotalToman) || subtotalToman < 0) throw new BadRequestException("The order total is invalid.");
    const order = await this.database.$transaction(async (transaction) => {
      const created = await transaction.order.create({ data: { orderNumber: this.orderNumber(), userId, status: "PENDING_PAYMENT", subtotalToman, discountToman: 0, totalToman: subtotalToman, currencyUnit: "TOMAN", placedAt: new Date(), expiresAt: new Date(Date.now() + 30 * 60 * 1000), items: { create: cart.items.map((item) => ({ packageId: item.package.id, packageTitleSnapshot: this.packageTitle(item.package), unitPriceToman: item.package.priceToman, quantity: item.quantity, lineTotalToman: item.package.priceToman * item.quantity })) }, payments: { create: { providerCode: this.environment.paymentProviderCode, status: "CREATED", idempotencyKey, requestedAmountToman: subtotalToman } } }, include: orderInclude });
      await transaction.cart.update({ where: { id: cart.id }, data: { status: "CHECKED_OUT" } });
      return created;
    });
    const attempt = order.payments[0];
    if (!attempt) throw new Error("Checkout payment attempt was not created.");
    try {
      const createdPayment = await this.provider().createPayment({ attemptId: attempt.id, orderNumber: order.orderNumber, amountToman: order.totalToman, idempotencyKey, callbackUrl: `${this.environment.paymentCallbackBaseUrl}/${this.environment.paymentProviderCode}/callback` });
      const updatedAttempt = await this.database.paymentAttempt.update({ where: { id: attempt.id }, data: { providerRequestId: createdPayment.providerRequestId, status: "REDIRECT_READY" } });
      await this.auditService.record({ actorUserId: userId, actorType: "USER", action: "CHECKOUT_CREATED", resourceType: "ORDER", resourceId: order.id, outcome: "SUCCESS", requestId, changes: { totalToman: order.totalToman, providerCode: updatedAttempt.providerCode } });
      return { order: this.safeOrder({ ...order, payments: [{ ...attempt, ...updatedAttempt, transaction: null }] }), payment: { id: updatedAttempt.id, providerCode: updatedAttempt.providerCode, status: updatedAttempt.status, providerRequestId: updatedAttempt.providerRequestId, redirectUrl: createdPayment.redirectUrl, expiresAt: createdPayment.expiresAt } };
    } catch (error) {
      await this.database.$transaction([
        this.database.paymentAttempt.update({ where: { id: attempt.id }, data: { status: "PROVIDER_ERROR", failureCode: "PROVIDER_UNAVAILABLE", failureDetail: error instanceof Error ? error.message.slice(0, 300) : "Payment provider error." } }),
        this.database.order.update({ where: { id: order.id }, data: { status: "PAYMENT_FAILED" } }),
      ]);
      throw error;
    }
  }

  async getOrder(userId: string, orderId: string) {
    const order = await this.database.order.findFirst({ where: { id: orderId, userId }, include: orderInclude });
    if (!order) throw new NotFoundException("Order not found.");
    return this.safeOrder(order);
  }

  private async verifiedResult(providerCode: string, input: PaymentCallbackDto): Promise<VerifyPaymentResult> {
    if (providerCode !== this.environment.paymentProviderCode) throw new NotFoundException("Payment provider not found.");
    return this.provider().verifyPayment(input);
  }

  async verifyCallback(providerCode: string, input: PaymentCallbackDto, requestId: string) {
    const attempt = await this.database.paymentAttempt.findUnique({ where: { id: input.attemptId }, include: { order: { include: { items: true } } } });
    if (!attempt || attempt.providerCode !== providerCode || attempt.providerRequestId !== input.providerRequestId) throw new NotFoundException("Payment attempt not found.");
    const verified = await this.verifiedResult(providerCode, input);
    const result = await this.database.$transaction(async (transaction) => {
      const current = await transaction.paymentAttempt.findUnique({ where: { id: attempt.id }, include: { order: { include: { items: true } }, transaction: true } });
      if (!current) throw new NotFoundException("Payment attempt not found.");
      const duplicateEvent = await transaction.paymentEvent.findFirst({ where: { paymentAttemptId: current.id, providerEventId: verified.providerEventId } });
      if (duplicateEvent || current.status === "VERIFIED" || current.order.status === "PAID") return { status: "already_processed", order: current.order };
      await transaction.paymentEvent.create({ data: { paymentAttemptId: current.id, providerEventId: verified.providerEventId, eventType: verified.outcome, payloadSummary: JSON.stringify({ providerCode, providerRequestId: verified.providerRequestId, providerTransactionId: verified.providerTransactionId, providerAmount: verified.providerAmount.toString(), providerCurrencyUnit: verified.providerCurrencyUnit, outcome: verified.outcome }) } });
      if (verified.outcome === "PENDING") {
        const updated = await transaction.paymentAttempt.update({ where: { id: current.id }, data: { status: "PENDING", providerRequestId: verified.providerRequestId } });
        await transaction.order.update({ where: { id: current.order.id }, data: { status: "PENDING_PAYMENT" } });
        return { status: updated.status, order: current.order };
      }
      if (verified.outcome !== "VERIFIED") {
        const updated = await transaction.paymentAttempt.update({ where: { id: current.id }, data: { status: verified.outcome, providerRequestId: verified.providerRequestId, providerTransactionId: verified.providerTransactionId, providerAmount: verified.providerAmount, providerCurrencyUnit: verified.providerCurrencyUnit, failureCode: verified.failureCode, failureDetail: verified.failureDetail } });
        await transaction.order.update({ where: { id: current.order.id }, data: { status: verified.outcome === "CANCELLED" ? "CANCELLED" : "PAYMENT_FAILED" } });
        return { status: updated.status, order: current.order };
      }
      if (verified.providerCurrencyUnit !== "TOMAN" || verified.providerAmount !== BigInt(current.order.totalToman)) {
        await transaction.paymentAttempt.update({ where: { id: current.id }, data: { status: "FAILED", providerRequestId: verified.providerRequestId, providerTransactionId: verified.providerTransactionId, providerAmount: verified.providerAmount, providerCurrencyUnit: verified.providerCurrencyUnit, failureCode: "AMOUNT_MISMATCH", failureDetail: "The verified amount or currency did not match the order." } });
        await transaction.order.update({ where: { id: current.order.id }, data: { status: "PAYMENT_FAILED" } });
        return { status: "FAILED", order: current.order };
      }
      await transaction.paymentAttempt.update({ where: { id: current.id }, data: { status: "VERIFIED", providerRequestId: verified.providerRequestId, providerTransactionId: verified.providerTransactionId, providerAmount: verified.providerAmount, providerCurrencyUnit: verified.providerCurrencyUnit, failureCode: null, failureDetail: null } });
      await transaction.paymentTransaction.create({ data: { paymentAttemptId: current.id, amountToman: current.order.totalToman, providerAmount: verified.providerAmount, providerUnit: verified.providerCurrencyUnit, verifiedAt: new Date() } });
      await transaction.order.update({ where: { id: current.order.id }, data: { status: "PAID", paidAt: new Date() } });
      for (const item of current.order.items) {
        const existing = await transaction.enrollment.findUnique({ where: { sourceOrderItemId: item.id } });
        if (!existing) await transaction.enrollment.create({ data: { userId: current.order.userId, packageId: item.packageId, sourceType: "PAYMENT", sourceOrderItemId: item.id, status: "ACTIVE" } });
      }
      return { status: "VERIFIED", order: current.order };
    });
    await this.auditService.record({ actorType: "SYSTEM", action: "PAYMENT_CALLBACK_PROCESSED", resourceType: "PAYMENT_ATTEMPT", resourceId: attempt.id, outcome: "SUCCESS", requestId, changes: { providerCode, status: result.status, orderId: attempt.orderId } });
    const order = await this.database.order.findUniqueOrThrow({ where: { id: attempt.orderId }, include: orderInclude });
    return { status: result.status, order: this.safeOrder(order) };
  }

  async listAdminOrders(query: OrderListQueryDto) {
    const page = Math.max(1, Math.floor(query.page));
    const pageSize = Math.min(100, Math.max(1, Math.floor(query.pageSize)));
    const search = query.search?.trim();
    const where: any = { ...(query.status ? { status: query.status } : {}), ...(search ? { OR: [{ orderNumber: { contains: search } }, { user: { emailDisplay: { contains: search } } }, { user: { emailNormalized: { contains: search.toLocaleLowerCase("en-US") } } }] } : {}) };
    const [orders, total] = await Promise.all([this.database.order.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize, include: { ...orderInclude, user: { select: { id: true, emailDisplay: true, displayName: true } } } }), this.database.order.count({ where })]);
    return { items: orders.map((order) => ({ ...this.safeOrder(order), user: { id: order.user.id, email: order.user.emailDisplay, displayName: order.user.displayName } })), page, pageSize, total };
  }

  async adminOrder(orderId: string) {
    const order = await this.database.order.findUnique({ where: { id: orderId }, include: { ...orderInclude, user: { select: { id: true, emailDisplay: true, displayName: true } }, items: { include: { package: { select: { id: true, slug: true } }, enrollment: true } } } });
    if (!order) throw new NotFoundException("Order not found.");
    return { ...this.safeOrder(order), user: order.user, items: order.items.map((item) => ({ id: item.id, packageId: item.packageId, packageSlug: item.package.slug, title: item.packageTitleSnapshot, unitPriceToman: item.unitPriceToman, quantity: item.quantity, lineTotalToman: item.lineTotalToman, enrollment: item.enrollment ? { id: item.enrollment.id, status: item.enrollment.status, startsAt: item.enrollment.startsAt, expiresAt: item.enrollment.expiresAt } : null })) };
  }

  async salesReport(query: SalesReportQueryDto) {
    const from = safeDate(query.from, "from");
    const to = safeDate(query.to, "to");
    const orders = await this.database.order.findMany({ where: { status: "PAID", ...(from || to ? { paidAt: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } } : {}) }, select: { id: true, totalToman: true, paidAt: true } });
    return { from: from ?? null, to: to ?? null, paidOrders: orders.length, grossToman: orders.reduce((sum, order) => sum + order.totalToman, 0), orders: orders.map((order) => ({ id: order.id, totalToman: order.totalToman, paidAt: order.paidAt })) };
  }

  async salesCsv(query: SalesReportQueryDto) {
    const report = await this.salesReport(query);
    const rows = ["order_id,total_toman,paid_at", ...report.orders.map((order) => `${order.id},${order.totalToman},${order.paidAt?.toISOString() ?? ""}`)];
    return `${rows.join("\n")}\n`;
  }

  providerStatus() { return { code: this.environment.paymentProviderCode, callbackBaseUrlConfigured: Boolean(this.environment.paymentCallbackBaseUrl), productionReady: this.environment.paymentProviderCode !== "offline" }; }
}
