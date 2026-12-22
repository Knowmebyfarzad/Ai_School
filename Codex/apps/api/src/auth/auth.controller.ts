import { Body, Controller, Delete, Get, Param, Patch, Post, Req, Res, UseGuards } from "@nestjs/common";
import type { Request, Response } from "express";
import { AuthService } from "./auth.service.js";
import { ChangePasswordDto, CorrectPendingEmailDto, EmailTokenDto, LoginDto, PasswordResetDto, PasswordResetRequestDto, RegisterDto, ResendVerificationDto, UpdateProfileDto } from "./auth.dto.js";
import { AuthRateLimitGuard } from "./auth-rate-limit.guard.js";
import { JwtAuthGuard, currentUser } from "./auth.guard.js";

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("check-email")
  @UseGuards(AuthRateLimitGuard)
  checkEmail(@Body() body: ResendVerificationDto) {
    return this.auth.checkEmail(body.email);
  }

  @Post("register")
  @UseGuards(AuthRateLimitGuard)
  async register(@Body() body: RegisterDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const result = await this.auth.register(body, response.locals.requestId, request.ip);
    const { verificationToken, ...user } = result;
    void verificationToken;
    return { user, verificationRequired: true };
  }

  @Post("verify-email")
  @UseGuards(AuthRateLimitGuard)
  verifyEmail(@Body() body: EmailTokenDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    return this.auth.verifyEmail(body.token, response.locals.requestId, request.ip);
  }

  @Post("resend-verification")
  @UseGuards(AuthRateLimitGuard)
  async resendVerification(@Body() body: ResendVerificationDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    await this.auth.resendVerification(body.email, response.locals.requestId, request.ip);
    return { accepted: true };
  }

  @Post("correct-pending-email")
  @UseGuards(AuthRateLimitGuard)
  correctPendingEmail(@Body() body: CorrectPendingEmailDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    return this.auth.correctPendingEmail(body, response.locals.requestId, request.ip);
  }

  @Post("login")
  @UseGuards(AuthRateLimitGuard)
  async login(@Body() body: LoginDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const result = await this.auth.login(body, response.locals.requestId, request.ip, request.header("user-agent"));
    response.cookie(this.auth.refreshCookieName(), result.refreshToken, this.auth.refreshCookieOptions());
    response.cookie(this.auth.csrfCookieName(), this.auth.csrfToken(), this.auth.csrfCookieOptions());
    return { accessToken: result.accessToken, tokenType: "Bearer", expiresAt: result.accessTokenExpiresAt, user: result.user };
  }

  @Post("refresh")
  @UseGuards(AuthRateLimitGuard)
  async refresh(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const result = await this.auth.refresh(request, response.locals.requestId, request.ip);
    response.cookie(this.auth.refreshCookieName(), result.refreshToken, this.auth.refreshCookieOptions());
    return { accessToken: result.accessToken, tokenType: "Bearer", expiresAt: result.accessTokenExpiresAt, user: result.user };
  }

  @Post("forgot-password")
  @UseGuards(AuthRateLimitGuard)
  async forgotPassword(@Body() body: PasswordResetRequestDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    await this.auth.requestPasswordReset(body.email, response.locals.requestId, request.ip);
    return { accepted: true };
  }

  @Post("reset-password")
  @UseGuards(AuthRateLimitGuard)
  resetPassword(@Body() body: PasswordResetDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    return this.auth.resetPassword(body.token, body.newPassword, response.locals.requestId, request.ip);
  }

  @Post("logout")
  @UseGuards(JwtAuthGuard)
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const user = currentUser(request)!;
    await this.auth.logout(user.sessionId, response.locals.requestId, request.ip);
    response.clearCookie(this.auth.refreshCookieName(), { httpOnly: true, secure: this.auth.refreshCookieOptions().secure, sameSite: this.auth.refreshCookieOptions().sameSite, path: "/api/v1/auth" });
    response.clearCookie(this.auth.csrfCookieName(), { httpOnly: false, secure: this.auth.csrfCookieOptions().secure, sameSite: this.auth.csrfCookieOptions().sameSite, path: "/" });
    return { status: "ok" };
  }

  @Post("logout-all")
  @UseGuards(JwtAuthGuard)
  async logoutAll(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const user = currentUser(request)!;
    const result = await this.auth.logoutAll(user.id, response.locals.requestId, request.ip);
    response.clearCookie(this.auth.refreshCookieName(), { httpOnly: true, secure: this.auth.refreshCookieOptions().secure, sameSite: this.auth.refreshCookieOptions().sameSite, path: "/api/v1/auth" });
    response.clearCookie(this.auth.csrfCookieName(), { httpOnly: false, secure: this.auth.csrfCookieOptions().secure, sameSite: this.auth.csrfCookieOptions().sameSite, path: "/" });
    return result;
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  me(@Req() request: Request) { return currentUser(request); }

  @Patch("me")
  @UseGuards(JwtAuthGuard)
  updateProfile(@Body() body: UpdateProfileDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    return this.auth.updateProfile(currentUser(request)!.id, body, response.locals.requestId);
  }

  @Post("change-password")
  @UseGuards(JwtAuthGuard)
  changePassword(@Body() body: ChangePasswordDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const user = currentUser(request)!;
    return this.auth.changePassword(user.id, body.currentPassword, body.newPassword, response.locals.requestId);
  }

  @Get("sessions")
  @UseGuards(JwtAuthGuard)
  sessions(@Req() request: Request) { return this.auth.listOwnSessions(currentUser(request)!.id); }

  @Delete("sessions/:id")
  @UseGuards(JwtAuthGuard)
  revokeSession(@Param("id") id: string, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    return this.auth.revokeOwnSession(currentUser(request)!.id, id, response.locals.requestId);
  }
}
