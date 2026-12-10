import { Type } from "class-transformer";
import { IsArray, IsBoolean, IsDefined, IsIn, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min, ValidateNested } from "class-validator";

export class PublicLocaleQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(16)
  locale?: string;
}

export class PublicCatalogQueryDto extends PublicLocaleQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  category?: string;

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
  @IsIn(["newest", "price_asc", "price_desc", "title_asc"])
  sort: "newest" | "price_asc" | "price_desc" | "title_asc" = "newest";

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minPriceToman?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  maxPriceToman?: number;
}

export class PublicSettingQueryDto extends PublicLocaleQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  prefix?: string;
}

export class PublicSettingTranslationDto {
  @IsString()
  @Matches(/^[a-z]{2,16}$/i)
  localeCode!: string;

  @IsDefined()
  value!: unknown;
}

export class UpsertPublicSettingDto {
  @IsString()
  @Matches(/^[a-z0-9][a-z0-9._-]{1,63}$/)
  key!: string;

  @IsString()
  @IsIn(["string", "rich_text", "json", "number", "boolean"])
  valueType!: string;

  @IsDefined()
  value!: unknown;

  @IsBoolean()
  isPublic = true;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PublicSettingTranslationDto)
  translations: PublicSettingTranslationDto[] = [];
}

export class UpdateLocaleDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  displayName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  nativeName?: string;

  @IsOptional()
  @IsIn(["LTR", "RTL"])
  direction?: "LTR" | "RTL";

  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}
