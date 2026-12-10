import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { after, before, test } from "node:test";
import Database from "better-sqlite3";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client.js";
import type { DatabaseService } from "../src/database/database.service.js";
import { AuditService } from "../src/audit/audit.service.js";
import { CatalogService } from "../src/catalog/catalog.service.js";
import { CommerceService } from "../src/commerce/commerce.service.js";
import { loadEnvironment } from "../src/config/environment.js";
import { hashPassword } from "../src/auth/password-hasher.js";
import { applyMigrations } from "./migration-helper.js";

let directory: string;
let database: PrismaClient;
let catalog: CatalogService;
let commerce: CommerceService;
let actorId: string;
let customerId: string;
let packageId: string;

before(async () => {
  directory = await mkdtemp(join(tmpdir(), "ai-school-commerce-"));
  const path = join(directory, "test.db");
  const sqlite = new Database(path);
  sqlite.pragma("foreign_keys = ON");
  applyMigrations(sqlite);
  sqlite.close();
  process.env.DATABASE_URL = `file:${path}`;
  database = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: `file:${path}` }) });
  await database.$connect();
  await database.locale.create({ data: { code: "en", displayName: "English", nativeName: "English", direction: "LTR", isEnabled: true, isDefault: true } });
  const [actor, customer] = await Promise.all([
    database.user.create({ data: { emailNormalized: "commerce-admin@example.com", emailDisplay: "commerce-admin@example.com", passwordHash: await hashPassword("A-long-test-password-123"), status: "ACTIVE", emailVerifiedAt: new Date() } }),
    database.user.create({ data: { emailNormalized: "commerce-customer@example.com", emailDisplay: "commerce-customer@example.com", passwordHash: await hashPassword("A-long-test-password-123"), status: "ACTIVE", emailVerifiedAt: new Date() } }),
  ]);
  actorId = actor.id;
  customerId = customer.id;
  const audit = new AuditService(database as unknown as DatabaseService);
  catalog = new CatalogService(database as unknown as DatabaseService, audit);
  commerce = new CommerceService(database as unknown as DatabaseService, audit);
  const item = await catalog.createPackage({ slug: "payment-package", baseLocale: "en", priceToman: 125000, categoryIds: [], courseIds: [], translations: [{ localeCode: "en", title: "Payment Package", description: "Payment test package" }] }, actorId, "commerce-package");
  await catalog.setPackageStatus(item.id, "PUBLISHED", actorId, "commerce-publish");
  packageId = item.id;
});

after(async () => {
  await database.$disconnect();
  await rm(directory, { recursive: true, force: true });
});

test("cart checkout uses tomans, creates an idempotent payment, and grants access only after verification", async () => {
  const cart = await commerce.addCartItem(customerId, { packageId, quantity: 1 });
  assert.equal(cart.totalToman, 125000);
  const checkout = await commerce.checkout(customerId, { idempotencyKey: "commerce-test-key-001" }, "commerce-checkout");
  assert.equal(checkout.order.status, "PENDING_PAYMENT");
  assert.equal(checkout.payment.status, "REDIRECT_READY");
  assert.ok(checkout.payment.redirectUrl);
  const callbackUrl = new URL(checkout.payment.redirectUrl!);
  const callback = Object.fromEntries(callbackUrl.searchParams.entries()) as any;
  callback.amountToman = Number(callback.amountToman);
  const verified = await commerce.verifyCallback("offline", callback, "commerce-callback");
  assert.equal(verified.status, "VERIFIED");
  assert.equal(verified.order.status, "PAID");
  assert.equal(await database.enrollment.count({ where: { userId: customerId, packageId } }), 1);
  assert.equal(await database.paymentTransaction.count(), 1);
  assert.equal(await database.paymentEvent.count(), 1);
  const adminOrders = await commerce.listAdminOrders({ page: 1, pageSize: 25 });
  assert.equal(adminOrders.total, 1);
  const report = await commerce.salesReport({});
  assert.equal(report.paidOrders, 1);
  assert.equal(report.grossToman, 125000);
  assert.match(await commerce.salesCsv({}), /order_id,total_toman,paid_at/);

  const repeated = await commerce.verifyCallback("offline", callback, "commerce-callback-repeat");
  assert.equal(repeated.status, "already_processed");
  assert.equal(await database.enrollment.count({ where: { userId: customerId, packageId } }), 1);
  assert.equal(await database.paymentTransaction.count(), 1);
  const replay = await commerce.checkout(customerId, { idempotencyKey: "commerce-test-key-001" }, "commerce-checkout-replay");
  assert.equal(replay.payment.id, checkout.payment.id);
  await assert.rejects(() => commerce.addCartItem(customerId, { packageId, quantity: 1 }), /active access/);
});

test("invalid callbacks do not alter an order", async () => {
  const second = await database.user.create({ data: { emailNormalized: "commerce-second@example.com", emailDisplay: "commerce-second@example.com", passwordHash: await hashPassword("A-long-test-password-123"), status: "ACTIVE", emailVerifiedAt: new Date() } });
  await commerce.addCartItem(second.id, { packageId, quantity: 1 });
  const checkout = await commerce.checkout(second.id, { idempotencyKey: "commerce-test-key-002" }, "commerce-checkout-2");
  const callbackUrl = new URL(checkout.payment.redirectUrl!);
  const callback = Object.fromEntries(callbackUrl.searchParams.entries()) as any;
  callback.amountToman = Number(callback.amountToman);
  callback.signature = "0".repeat(64);
  await assert.rejects(() => commerce.verifyCallback("offline", callback, "commerce-invalid-callback"), /signature/);
  const order = await database.order.findUniqueOrThrow({ where: { id: checkout.order.id } });
  assert.equal(order.status, "PENDING_PAYMENT");
  assert.equal(await database.enrollment.count({ where: { userId: second.id, packageId } }), 0);
});

test("failed callbacks are recorded without granting enrollment", async () => {
  const third = await database.user.create({ data: { emailNormalized: "commerce-third@example.com", emailDisplay: "commerce-third@example.com", passwordHash: await hashPassword("A-long-test-password-123"), status: "ACTIVE", emailVerifiedAt: new Date() } });
  await commerce.addCartItem(third.id, { packageId, quantity: 1 });
  const checkout = await commerce.checkout(third.id, { idempotencyKey: "commerce-test-key-003" }, "commerce-checkout-3");
  const callbackUrl = new URL(checkout.payment.redirectUrl!);
  const attemptId = callbackUrl.searchParams.get("attemptId")!;
  const providerRequestId = callbackUrl.searchParams.get("providerRequestId")!;
  const eventId = "offline-failed-event";
  const status = "FAILED";
  const amountToman = 125000;
  const currencyUnit = "TOMAN";
  const signature = createHmac("sha256", loadEnvironment().paymentSigningSecret).update([attemptId, providerRequestId, amountToman, currencyUnit, status, eventId].join("|")).digest("hex");
  const failed = await commerce.verifyCallback("offline", { attemptId, providerRequestId, amountToman, currencyUnit, status, eventId, signature }, "commerce-failed-callback");
  assert.equal(failed.status, "FAILED");
  assert.equal(failed.order.status, "PAYMENT_FAILED");
  assert.equal(await database.enrollment.count({ where: { userId: third.id, packageId } }), 0);
});
