import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { CommerceController, GuestCommerceController, PaymentCallbackController, AdminOrdersController, AdminReportsController, AdminPaymentsController } from "./commerce.controller.js";
import { CommerceService } from "./commerce.service.js";
import { CommerceWorker } from "./commerce.worker.js";

@Module({ imports: [AuthModule], controllers: [CommerceController, GuestCommerceController, PaymentCallbackController, AdminOrdersController, AdminReportsController, AdminPaymentsController], providers: [CommerceService, CommerceWorker], exports: [CommerceService] })
export class CommerceModule {}
