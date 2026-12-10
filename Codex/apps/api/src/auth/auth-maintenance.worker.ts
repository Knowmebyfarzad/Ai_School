import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { AuthService } from "./auth.service.js";

@Injectable()
export class AuthMaintenanceWorker implements OnModuleInit, OnModuleDestroy {
  private timer?: ReturnType<typeof setInterval>;

  constructor(private readonly auth: AuthService) {}

  onModuleInit() {
    this.timer = setInterval(() => { void this.auth.cleanupExpiredCredentials(); }, 60 * 60_000);
    this.timer.unref?.();
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }
}
