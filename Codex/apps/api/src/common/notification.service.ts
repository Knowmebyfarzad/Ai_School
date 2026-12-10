import { Injectable, ServiceUnavailableException } from "@nestjs/common";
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

  private async send(message: NotificationMessage) {
    const endpoint = this.environment.notificationWebhookUrl;
    if (!endpoint) return { delivered: false, reason: "NOT_CONFIGURED" } as const;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(message),
    });
    if (!response.ok) throw new ServiceUnavailableException("The notification service is unavailable.");
    return { delivered: true } as const;
  }

  sendVerificationEmail(to: string, token: string) {
    return this.send({ type: "EMAIL_VERIFICATION", to, token, link: `${this.environment.appOrigin}/verify-email?token=${encodeURIComponent(token)}` });
  }

  sendPasswordResetEmail(to: string, token: string) {
    return this.send({ type: "PASSWORD_RESET", to, token, link: `${this.environment.appOrigin}/reset-password?token=${encodeURIComponent(token)}` });
  }
}
