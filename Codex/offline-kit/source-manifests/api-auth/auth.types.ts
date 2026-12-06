export type SafeUser = {
  id: string;
  email: string;
  displayName: string | null;
  status: string;
  preferredLocaleCode: string | null;
  roles: string[];
  permissions: string[];
};

export type AuthenticatedUser = SafeUser & { sessionId: string; accessTokenId: string };
