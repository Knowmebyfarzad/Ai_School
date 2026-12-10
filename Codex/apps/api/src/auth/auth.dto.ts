import { IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength, Matches } from "class-validator";

export class RegisterDto {
  @IsEmail()
  @MaxLength(320)
  email!: string;

  @IsString()
  @MinLength(12)
  @MaxLength(128)
  password!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  displayName?: string;
}

export class LoginDto {
  @IsEmail()
  @MaxLength(320)
  email!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  password!: string;
}

export class EmailTokenDto {
  @IsString()
  @MinLength(32)
  @MaxLength(200)
  token!: string;
}

export class ResendVerificationDto {
  @IsEmail()
  @MaxLength(320)
  email!: string;
}

export class CorrectPendingEmailDto {
  @IsEmail()
  @MaxLength(320)
  currentEmail!: string;

  @IsEmail()
  @MaxLength(320)
  newEmail!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  password!: string;
}

export class PasswordResetRequestDto extends ResendVerificationDto {}

export class PasswordResetDto extends EmailTokenDto {
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  newPassword!: string;
}

export class ChangePasswordDto {
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  currentPassword!: string;

  @IsString()
  @MinLength(12)
  @MaxLength(128)
  newPassword!: string;
}

export class StatusUpdateDto {
  @IsIn(["ACTIVE", "DISABLED"])
  status!: "ACTIVE" | "DISABLED";
}

export class RoleDto {
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  roleCode!: string;
}

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  displayName?: string | null;

  @IsOptional()
  @IsString()
  @Matches(/^[a-z]{2,16}$/i)
  preferredLocaleCode?: string | null;
}
