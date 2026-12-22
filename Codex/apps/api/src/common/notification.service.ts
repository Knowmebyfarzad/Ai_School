import { Injectable, Logger, ServiceUnavailableException } from "@nestjs/common";
import nodemailer from "nodemailer";
import { loadEnvironment } from "../config/environment.js";

type NotificationMessage = {
  type: "EMAIL_VERIFICATION" | "PASSWORD_RESET";
  to: string;
  token: string;
  link: string;
};

@Injectable()
export class NotificationService {
  private readonly environment = loadEnvironment();
  private readonly logger = new Logger(NotificationService.name);
  private readonly transporter =
    this.environment.smtpHost && this.environment.smtpUser && this.environment.smtpPass
      ? nodemailer.createTransport({
          host: this.environment.smtpHost,
          port: this.environment.smtpPort,
          secure: this.environment.smtpSecure,
          auth: {
            user: this.environment.smtpUser,
            pass: this.environment.smtpPass,
          },
        })
      : null;

  private buildEmailContent(message: NotificationMessage) {
    const isVerification = message.type === "EMAIL_VERIFICATION";
    const subject = isVerification
      ? "تأیید حساب کاربری | Amirreza Vision"
      : "بازیابی رمز عبور | Amirreza Vision";
    const headline = isVerification ? "تأیید آدرس ایمیل" : "درخواست بازیابی رمز عبور";
    const bodyText = isVerification
      ? "برای فعال‌سازی حساب کاربری خود در Amirreza Vision روی دکمه زیر کلیک کنید:"
      : "برای تنظیم رمز عبور جدید در Amirreza Vision روی دکمه زیر کلیک کنید:";
    const buttonLabel = isVerification ? "تأیید ایمیل" : "تغییر رمز عبور";

    const text = `${headline}\n\n${bodyText}\n${message.link}\n`;
    const html = `
      <div style="background:#07080D;padding:32px 16px;font-family:Tahoma,Arial,sans-serif;color:#f3f4f6;direction:rtl;text-align:right;">
        <div style="max-width:520px;margin:0 auto;background:#11131d;border:1px solid rgba(255,255,255,0.12);border-radius:20px;padding:32px;">
          <div style="font-size:20px;font-weight:700;color:#D6C7B2;margin-bottom:16px;">Amirreza Vision</div>
          <h2 style="font-size:18px;margin:0 0 12px;color:#ffffff;">${headline}</h2>
          <p style="font-size:14px;line-height:1.8;color:#cbd5e1;margin:0 0 24px;">${bodyText}</p>
          <a href="${message.link}" style="display:inline-block;background:#D6C7B2;color:#090B11;text-decoration:none;font-weight:700;font-size:14px;padding:12px 28px;border-radius:999px;">
            ${buttonLabel}
          </a>
          <p style="font-size:11px;color:#64748b;margin:24px 0 0;word-break:break-all;direction:ltr;text-align:left;">
            ${message.link}
          </p>
        </div>
      </div>
    `;
    return { subject, text, html };
  }

  private async send(message: NotificationMessage) {
    if (this.transporter) {
      const { subject, text, html } = this.buildEmailContent(message);
      try {
        const info = await this.transporter.sendMail({
          from: this.environment.smtpFrom,
          to: message.to,
          subject,
          text,
          html,
        });
        this.logger.log(`Email sent (${message.type}) to ${message.to}: ${info.messageId}`);
        return { delivered: true, channel: "smtp", messageId: info.messageId } as const;
      } catch (error) {
        this.logger.error(`SMTP send failed for ${message.to}`, error instanceof Error ? error.stack : String(error));
        throw new ServiceUnavailableException("The email service is currently unavailable.");
      }
    }

    const endpoint = this.environment.notificationWebhookUrl;
    if (!endpoint) {
      this.logger.warn(`Email not sent (SMTP not configured). Type=${message.type}, To=${message.to}, Link=${message.link}`);
      return { delivered: false, reason: "NOT_CONFIGURED" } as const;
    }

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(message),
    });
    if (!response.ok) throw new ServiceUnavailableException("The notification service is unavailable.");
    return { delivered: true, channel: "webhook" } as const;
  }

  sendVerificationEmail(to: string, token: string) {
    return this.send({
      type: "EMAIL_VERIFICATION",
      to,
      token,
      link: `${this.environment.appOrigin}/verify-email?token=${encodeURIComponent(token)}`,
    });
  }

  sendPasswordResetEmail(to: string, token: string) {
    return this.send({
      type: "PASSWORD_RESET",
      to,
      token,
      link: `${this.environment.appOrigin}/reset-password?token=${encodeURIComponent(token)}`,
    });
  }
}
