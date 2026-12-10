export type PaymentStatus = "VERIFIED" | "FAILED" | "CANCELLED" | "PENDING";

export type CreatePaymentRequest = {
  attemptId: string;
  orderNumber: string;
  amountToman: number;
  idempotencyKey: string;
  callbackUrl: string;
};

export type CreatePaymentResult = {
  providerRequestId: string;
  redirectUrl: string;
  expiresAt: Date;
};

export type ReconcilePaymentRequest = {
  attemptId: string;
  orderNumber: string;
  providerRequestId: string;
  amountToman: number;
};

export type VerifyPaymentRequest = {
  attemptId: string;
  providerRequestId: string;
  providerTransactionId?: string;
  amountToman: number;
  currencyUnit: string;
  status: PaymentStatus;
  eventId: string;
  signature: string;
  detail?: string;
};

export type VerifyPaymentResult = {
  outcome: PaymentStatus;
  providerRequestId: string;
  providerTransactionId: string;
  providerAmount: bigint;
  providerCurrencyUnit: string;
  providerEventId: string;
  failureCode?: string;
  failureDetail?: string;
};

export interface PaymentProvider {
  readonly code: string;
  createPayment(request: CreatePaymentRequest): Promise<CreatePaymentResult>;
  verifyPayment(request: VerifyPaymentRequest): Promise<VerifyPaymentResult>;
  reconcilePayment(request: ReconcilePaymentRequest): Promise<VerifyPaymentRequest>;
}
