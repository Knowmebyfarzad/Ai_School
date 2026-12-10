import { Type } from "class-transformer";
import { IsBoolean, IsIn, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength } from "class-validator";

export class AddCartItemDto {
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  packageId!: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1)
  quantity = 1;
}

export class CheckoutDto {
  @IsOptional()
  @IsString()
  @Matches(/^[A-Za-z0-9._:-]{8,120}$/)
  idempotencyKey?: string;
}

export class PaymentReconcileDto {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  attemptId!: string;
}

export class PaymentCallbackDto {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  attemptId!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(160)
  providerRequestId!: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  providerTransactionId?: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  amountToman!: number;

  @IsString()
  @IsIn(["TOMAN"])
  currencyUnit!: string;

  @IsIn(["VERIFIED", "FAILED", "CANCELLED", "PENDING"])
  status!: "VERIFIED" | "FAILED" | "CANCELLED" | "PENDING";

  @IsString()
  @MinLength(1)
  @MaxLength(160)
  eventId!: string;

  @IsString()
  @MinLength(32)
  @MaxLength(200)
  signature!: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  detail?: string;
}

export class OrderListQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize = 25;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  status?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  search?: string;
}

export class SalesReportQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(32)
  from?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  to?: string;
}
