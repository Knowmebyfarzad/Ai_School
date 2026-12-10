import { Type } from "class-transformer";
import { IsBoolean, IsDateString, IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from "class-validator";

export class LearningLocaleQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(16)
  locale?: string;
}

export class LearningPageQueryDto extends LearningLocaleQueryDto {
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
  pageSize = 20;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  status?: string;
}

export class LessonProgressDto {
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(604800)
  positionSeconds!: number;

  @IsOptional()
  @IsBoolean()
  completed?: boolean;
}

export class GrantEnrollmentDto {
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  packageId!: string;

  @IsOptional()
  @IsDateString()
  startsAt?: string;

  @IsOptional()
  @IsDateString()
  expiresAt?: string | null;
}

export class EnrollmentStatusDto {
  @IsIn(["ACTIVE", "REVOKED"])
  status!: "ACTIVE" | "REVOKED";

  @IsOptional()
  @IsString()
  @MaxLength(300)
  revokeReason?: string;
}
