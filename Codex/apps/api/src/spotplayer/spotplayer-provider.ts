export type SpotPlayerScopeType = "PACKAGE" | "COURSE" | "LESSON";

export type SpotPlayerIssueInput = {
  licenseId: string;
  enrollmentId: string;
  userId: string;
  packageId: string;
  scopeType: SpotPlayerScopeType;
  scopedEntityId: string | null;
  expiresAt: Date | null;
};

export type SpotPlayerIssueResult = {
  providerLicenseId: string;
  status: "ACTIVE";
  issuedAt: Date;
  expiresAt: Date | null;
};

export type SpotPlayerPlaybackInput = {
  providerLicenseId: string;
  userId: string;
  lessonId: string;
};

export type SpotPlayerPlaybackResult = {
  playerToken: string;
  playerUrl: string | null;
  expiresAt: Date | null;
};

export interface SpotPlayerProvider {
  readonly code: string;
  readonly productionReady: boolean;
  issueLicense(input: SpotPlayerIssueInput): Promise<SpotPlayerIssueResult>;
  revokeLicense(providerLicenseId: string): Promise<void>;
  renewLicense(providerLicenseId: string, expiresAt: Date | null): Promise<{ expiresAt: Date | null }>;
  createPlaybackSession(input: SpotPlayerPlaybackInput): Promise<SpotPlayerPlaybackResult>;
}
