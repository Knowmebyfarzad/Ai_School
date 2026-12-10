import { Type } from "class-transformer";
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from "class-validator";

export class LicenseListQueryDto {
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
}

export class LicenseRenewDto {
  @IsOptional()
  @IsString()
  @MaxLength(40)
  expiresAt?: string;
}

export class ProcessLicenseJobsDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit = 10;
}

export class LicenseScopeDto {
  @IsIn(["PACKAGE", "COURSE", "LESSON"])
  scopeType!: "PACKAGE" | "COURSE" | "LESSON";

  @IsOptional()
  @IsString()
  @MaxLength(100)
  scopedEntityId?: string;
}
