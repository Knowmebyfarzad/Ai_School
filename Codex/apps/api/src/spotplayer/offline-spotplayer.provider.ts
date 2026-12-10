import { createHmac } from "node:crypto";
import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import { loadEnvironment } from "../config/environment.js";
import type { SpotPlayerIssueInput, SpotPlayerIssueResult, SpotPlayerPlaybackInput, SpotPlayerPlaybackResult, SpotPlayerProvider } from "./spotplayer-provider.js";

@Injectable()
export class OfflineSpotPlayerProvider implements SpotPlayerProvider {
  readonly code = "offline";
  readonly productionReady = false;
  private readonly environment = loadEnvironment();

  private ensureAllowed() {
    if (this.environment.nodeEnv === "production") throw new ServiceUnavailableException("SpotPlayer is not configured for production.");
  }

  async issueLicense(input: SpotPlayerIssueInput): Promise<SpotPlayerIssueResult> {
    this.ensureAllowed();
    return { providerLicenseId: `offline_${input.licenseId}`, status: "ACTIVE", issuedAt: new Date(), expiresAt: input.expiresAt };
  }

  async revokeLicense(providerLicenseId: string) {
    this.ensureAllowed();
    void providerLicenseId;
  }

  async renewLicense(providerLicenseId: string, expiresAt: Date | null) {
    this.ensureAllowed();
    void providerLicenseId;
    return { expiresAt };
  }

  async createPlaybackSession(input: SpotPlayerPlaybackInput): Promise<SpotPlayerPlaybackResult> {
    this.ensureAllowed();
    const token = createHmac("sha256", this.environment.paymentSigningSecret).update(`${input.providerLicenseId}:${input.userId}:${input.lessonId}`).digest("base64url");
    return { playerToken: `offline.${token}`, playerUrl: null, expiresAt: null };
  }
}
