import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { CommerceService } from "./commerce.service.js";

@Injectable()
export class CommerceWorker implements OnModuleInit, OnModuleDestroy {
  private timer?: ReturnType<typeof setInterval>;

  constructor(private readonly commerce: CommerceService) {}

  onModuleInit() {
    this.timer = setInterval(() => {
      void this.commerce.expireOrders();
      void this.commerce.reconcilePendingPayments();
      void this.commerce.cleanupGuestCarts();
    }, 60_000);
    this.timer.unref?.();
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }
}
