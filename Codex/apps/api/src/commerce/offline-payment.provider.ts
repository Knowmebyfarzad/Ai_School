import { createHmac, timingSafeEqual } from "node:crypto";
import { ServiceUnavailableException, UnauthorizedException } from "@nestjs/common";
import type { AppEnvironment } from "../config/environment.js";
import type { CreatePaymentRequest, CreatePaymentResult, PaymentProvider, ReconcilePaymentRequest, VerifyPaymentRequest, VerifyPaymentResult } from "./payment-provider.js";

const canonical = (request: Pick<VerifyPaymentRequest, "attemptId" | "providerRequestId" | "amountToman" | "currencyUnit" | "status" | "eventId">) => [request.attemptId, request.providerRequestId, request.amountToman, request.currencyUnit, request.status, request.eventId].join("|");

const signatureFor = (value: string, secret: string) => createHmac("sha256", secret).update(value).digest("hex");

export class OfflinePaymentProvider implements PaymentProvider {
  readonly code = "offline";

  constructor(private readonly environment: AppEnvironment) {}

  async createPayment(request: CreatePaymentRequest): Promise<CreatePaymentResult> {
    if (this.environment.nodeEnv === "production") throw new ServiceUnavailableException("The configured payment provider is not available in production.");
    const providerRequestId = `offline_${request.attemptId}`;
    const eventId = `offline_event_${request.attemptId}`;
    const status = "VERIFIED";
    const query = new URLSearchParams({ attemptId: request.attemptId, providerRequestId, amountToman: String(request.amountToman), currencyUnit: "TOMAN", status, eventId, signature: signatureFor(canonical({ attemptId: request.attemptId, providerRequestId, amountToman: request.amountToman, currencyUnit: "TOMAN", status, eventId }), this.environment.paymentSigningSecret) });
    return { providerRequestId, redirectUrl: `${request.callbackUrl}?${query.toString()}`, expiresAt: new Date(Date.now() + 30 * 60 * 1000) };
  }

  async verifyPayment(request: VerifyPaymentRequest): Promise<VerifyPaymentResult> {
    const expected = signatureFor(canonical(request), this.environment.paymentSigningSecret);
    const provided = Buffer.from(request.signature, "ascii");
    const expectedBuffer = Buffer.from(expected, "ascii");
    if (provided.length !== expectedBuffer.length || !timingSafeEqual(provided, expectedBuffer)) throw new UnauthorizedException("Payment callback signature is invalid.");
    return { outcome: request.status, providerRequestId: request.providerRequestId, providerTransactionId: request.providerTransactionId ?? `offline_tx_${request.eventId}`, providerAmount: BigInt(request.amountToman), providerCurrencyUnit: request.currencyUnit, providerEventId: request.eventId, ...(request.status === "FAILED" || request.status === "CANCELLED" ? { failureCode: request.status, failureDetail: request.detail ?? "The payment was not completed." } : {}) };
  }

  async reconcilePayment(request: ReconcilePaymentRequest): Promise<VerifyPaymentRequest> {
    const status = "PENDING" as const;
    const eventId = `offline_reconcile_${request.attemptId}`;
    const unsigned = { attemptId: request.attemptId, providerRequestId: request.providerRequestId, amountToman: request.amountToman, currencyUnit: "TOMAN", status, eventId } as const;
    return { ...unsigned, signature: signatureFor(canonical(unsigned), this.environment.paymentSigningSecret) };
  }
}
