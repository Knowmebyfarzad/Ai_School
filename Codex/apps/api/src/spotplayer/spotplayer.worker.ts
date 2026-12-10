import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { SpotPlayerService } from "./spotplayer.service.js";

@Injectable()
export class SpotPlayerWorker implements OnModuleInit, OnModuleDestroy {
  private timer?: ReturnType<typeof setInterval>;

  constructor(private readonly spotPlayer: SpotPlayerService) {}

  onModuleInit() {
    this.timer = setInterval(() => { void this.spotPlayer.processNextJobs(10); }, 5_000);
    this.timer.unref?.();
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }
}
