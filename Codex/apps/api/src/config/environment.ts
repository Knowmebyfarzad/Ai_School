import { randomBytes } from "node:crypto";

export type AppEnvironment = {
  nodeEnv: "development" | "test" | "production";
  port: number;
  databaseUrl: string;
  mediaRoot: string;
  backupRoot: string;
  logLevel: string;
  trustProxy: number;
  databaseBusyTimeoutMs: number;
  refreshCookieName: string;
  csrfCookieName: string;
  accessTokenTtlSeconds: number;
  refreshTokenTtlSeconds: number;
  jwtAccessSecret: string;
  jwtRefreshSecret: string;
  jwtIssuer: string;
  jwtAudience: string;
  jwtClockSkewSeconds: number;
  appOrigin: string;
  notificationWebhookUrl: string;
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  smtpPass: string;
  smtpFrom: string;
  sessionSecure: boolean;
  sessionSameSite: "lax" | "strict" | "none";
  mediaMaxBytes: number;
  mediaAllowedMimeTypes: string[];
  paymentProviderCode: string;
  paymentCallbackBaseUrl: string;
  paymentSigningSecret: string;
  spotPlayerProviderCode: string;
  spotPlayerApiBaseUrl: string;
  spotPlayerApiKey: string;
  spotPlayerWebhookSecret: string;
};

const developmentSecrets = new Map<string, string>();

const required = (env: NodeJS.ProcessEnv, key: string, fallback?: string) => {
  const value = env[key] ?? fallback;
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
};

const integer = (value: string, key: string) => {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isInteger(parsed) || parsed < 0) throw new Error(`${key} must be a non-negative integer`);
  return parsed;
};

const boolean = (value: string, key: string) => {
  if (value === "true") return true;
  if (value === "false") return false;
  throw new Error(`${key} must be true or false`);
};

const secret = (env: NodeJS.ProcessEnv, key: string, nodeEnv: AppEnvironment["nodeEnv"]) => {
  const configured = env[key];
  if (configured) {
    if (configured.length < 32) throw new Error(`${key} must contain at least 32 characters`);
    return configured;
  }
  if (nodeEnv === "production") throw new Error(`Missing required environment variable: ${key}`);
  const existing = developmentSecrets.get(key);
  if (existing) return existing;
  const generated = randomBytes(32).toString("base64url");
  developmentSecrets.set(key, generated);
  return generated;
};

export const loadEnvironment = (env: NodeJS.ProcessEnv = process.env): AppEnvironment => {
  const nodeEnv = required(env, "NODE_ENV", "development");
  if (!(["development", "test", "production"] as const).includes(nodeEnv as AppEnvironment["nodeEnv"])) {
    throw new Error("NODE_ENV must be development, test, or production");
  }
  const databaseUrl = required(env, "DATABASE_URL", "file:../../data/ai-school.db");
  if (!databaseUrl.startsWith("file:")) throw new Error("DATABASE_URL must use a local SQLite file URL");
  const jwtAccessSecret = secret(env, "JWT_ACCESS_SECRET", nodeEnv as AppEnvironment["nodeEnv"]);
  const jwtRefreshSecret = secret(env, "JWT_REFRESH_SECRET", nodeEnv as AppEnvironment["nodeEnv"]);
  if (jwtAccessSecret === jwtRefreshSecret) throw new Error("JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different");
  const accessTokenTtlSeconds = integer(required(env, "ACCESS_TOKEN_TTL_SECONDS", "900"), "ACCESS_TOKEN_TTL_SECONDS");
  const refreshTokenTtlSeconds = integer(required(env, "REFRESH_TOKEN_TTL_SECONDS", "2592000"), "REFRESH_TOKEN_TTL_SECONDS");
  if (accessTokenTtlSeconds < 60 || accessTokenTtlSeconds >= refreshTokenTtlSeconds) throw new Error("ACCESS_TOKEN_TTL_SECONDS must be at least 60 seconds and shorter than REFRESH_TOKEN_TTL_SECONDS");
  const appOrigin = required(env, "APP_ORIGIN", nodeEnv === "production" ? undefined : "http://localhost:3000");
  if (nodeEnv === "production" && !appOrigin.startsWith("https://")) throw new Error("APP_ORIGIN must use HTTPS in production");
  const sessionSecure = boolean(required(env, "SESSION_SECURE", nodeEnv === "production" ? "true" : "false"), "SESSION_SECURE");
  if (nodeEnv === "production" && !sessionSecure) throw new Error("SESSION_SECURE must be true in production");
  const sessionSameSite = required(env, "SESSION_SAME_SITE", "lax");
  if (!(sessionSameSite === "lax" || sessionSameSite === "strict" || sessionSameSite === "none")) throw new Error("SESSION_SAME_SITE must be lax, strict, or none");
  if (sessionSameSite === "none" && !sessionSecure) throw new Error("SESSION_SECURE must be true when SESSION_SAME_SITE is none");
  const mediaAllowedMimeTypes = required(env, "MEDIA_ALLOWED_MIME_TYPES", "video/mp4,video/webm,audio/mpeg,audio/mp4,image/jpeg,image/png,image/webp,application/pdf").split(",").map((value) => value.trim()).filter(Boolean);
  const paymentProviderCode = required(env, "PAYMENT_PROVIDER_CODE", "offline").trim().toLocaleLowerCase("en-US");
  const paymentCallbackBaseUrl = required(env, "PAYMENT_CALLBACK_BASE_URL", `${appOrigin}/api/v1/payments`);
  const paymentSigningSecret = secret(env, "PAYMENT_SIGNING_SECRET", nodeEnv as AppEnvironment["nodeEnv"]);
  const spotPlayerProviderCode = required(env, "SPOTPLAYER_PROVIDER_CODE", "offline").trim().toLocaleLowerCase("en-US");
  const spotPlayerApiBaseUrl = (env.SPOTPLAYER_API_BASE_URL ?? "").trim();
  const spotPlayerApiKey = spotPlayerProviderCode === "offline" ? "" : secret(env, "SPOTPLAYER_API_KEY", nodeEnv as AppEnvironment["nodeEnv"]);
  const spotPlayerWebhookSecret = spotPlayerProviderCode === "offline" ? "" : secret(env, "SPOTPLAYER_WEBHOOK_SECRET", nodeEnv as AppEnvironment["nodeEnv"]);
  return {
    nodeEnv: nodeEnv as AppEnvironment["nodeEnv"],
    port: integer(required(env, "API_PORT", "4000"), "API_PORT"),
    databaseUrl,
    mediaRoot: required(env, "MEDIA_ROOT", "./media"),
    backupRoot: required(env, "BACKUP_ROOT", "./backups"),
    logLevel: required(env, "LOG_LEVEL", "info"),
    trustProxy: integer(required(env, "TRUST_PROXY", "1"), "TRUST_PROXY"),
    databaseBusyTimeoutMs: integer(required(env, "DATABASE_BUSY_TIMEOUT_MS", "5000"), "DATABASE_BUSY_TIMEOUT_MS"),
    refreshCookieName: required(env, "REFRESH_COOKIE_NAME", "ai_school_refresh"),
    csrfCookieName: required(env, "CSRF_COOKIE_NAME", "ai_school_csrf"),
    accessTokenTtlSeconds,
    refreshTokenTtlSeconds,
    jwtAccessSecret,
    jwtRefreshSecret,
    jwtIssuer: required(env, "JWT_ISSUER", "ai-school-api"),
    jwtAudience: required(env, "JWT_AUDIENCE", "ai-school-web"),
    jwtClockSkewSeconds: integer(required(env, "JWT_CLOCK_SKEW_SECONDS", "5"), "JWT_CLOCK_SKEW_SECONDS"),
    appOrigin,
    notificationWebhookUrl: (env.NOTIFICATION_WEBHOOK_URL ?? "").trim(),
    smtpHost: (env.SMTP_HOST ?? "").trim(),
    smtpPort: integer(required(env, "SMTP_PORT", "587"), "SMTP_PORT"),
    smtpSecure: boolean(required(env, "SMTP_SECURE", "false"), "SMTP_SECURE"),
    smtpUser: (env.SMTP_USER ?? "").trim(),
    smtpPass: (env.SMTP_PASS ?? "").trim(),
    smtpFrom: (env.SMTP_FROM ?? env.SMTP_USER ?? "no-reply@amirrezavision.local").trim(),
    sessionSecure,
    sessionSameSite,
    mediaMaxBytes: integer(required(env, "MEDIA_MAX_BYTES", "524288000"), "MEDIA_MAX_BYTES"),
    mediaAllowedMimeTypes,
    paymentProviderCode,
    paymentCallbackBaseUrl,
    paymentSigningSecret,
    spotPlayerProviderCode,
    spotPlayerApiBaseUrl,
    spotPlayerApiKey,
    spotPlayerWebhookSecret,
  };
};
