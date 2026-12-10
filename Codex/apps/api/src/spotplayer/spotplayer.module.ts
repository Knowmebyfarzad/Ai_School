import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { AdminSpotPlayerController } from "./spotplayer.controller.js";
import { OfflineSpotPlayerProvider } from "./offline-spotplayer.provider.js";
import { SpotPlayerService } from "./spotplayer.service.js";
import { SpotPlayerWorker } from "./spotplayer.worker.js";

@Module({ imports: [AuthModule], controllers: [AdminSpotPlayerController], providers: [OfflineSpotPlayerProvider, SpotPlayerService, SpotPlayerWorker], exports: [SpotPlayerService] })
export class SpotPlayerModule {}
