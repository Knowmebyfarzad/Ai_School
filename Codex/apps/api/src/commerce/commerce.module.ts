import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { CommerceController, PaymentCallbackController, AdminOrdersController, AdminReportsController, AdminPaymentsController } from "./commerce.controller.js";
import { CommerceService } from "./commerce.service.js";

@Module({ imports: [AuthModule], controllers: [CommerceController, PaymentCallbackController, AdminOrdersController, AdminReportsController, AdminPaymentsController], providers: [CommerceService], exports: [CommerceService] })
export class CommerceModule {}
