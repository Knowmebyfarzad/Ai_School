import { Type } from "class-transformer";
import { IsArray, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength, ValidateNested } from "class-validator";

export class TranslationDto {
  @IsString()
  @MinLength(2)
  @MaxLength(16)
  localeCode!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(240)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  summary?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100_000)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(240)
  seoTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  seoDescription?: string;
}

export class PackageDto {
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  slug!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(16)
  baseLocale!: string;

  @IsInt()
  @Min(0)
  @Max(2_000_000_000)
  priceToman!: number;

  @IsArray()
  @IsUUID("4", { each: true })
  categoryIds: string[] = [];

  @IsArray()
  @IsUUID("4", { each: true })
  courseIds: string[] = [];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TranslationDto)
  translations: TranslationDto[] = [];
}

export class CourseDto {
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  slug!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(16)
  baseLocale!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TranslationDto)
  translations: TranslationDto[] = [];
}

export class LessonDto {
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  slug!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(16)
  baseLocale!: string;

  @IsInt()
  @Min(0)
  sortOrder!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  durationSeconds?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TranslationDto)
  translations: TranslationDto[] = [];
}

export class CategoryDto {
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  slug!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(16)
  baseLocale!: string;

  @IsOptional()
  @IsUUID("4")
  parentId?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TranslationDto)
  translations: TranslationDto[] = [];
}

export class StatusDto {
  @IsString()
  status!: string;
}

export class AttachMediaDto {
  @IsUUID("4")
  mediaAssetId!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(40)
  purpose!: string;

  @IsInt()
  @Min(0)
  sortOrder!: number;
}
