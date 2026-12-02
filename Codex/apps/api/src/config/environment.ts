export type AppEnvironment = {
  nodeEnv: "development" | "test" | "production";
  port: number;
  databaseUrl: string;
  mediaRoot: string;
  backupRoot: string;
  logLevel: string;
  trustProxy: number;
  databaseBusyTimeoutMs: number;
};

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

export const loadEnvironment = (env: NodeJS.ProcessEnv = process.env): AppEnvironment => {
  const nodeEnv = required(env, "NODE_ENV", "development");
  if (!(["development", "test", "production"] as const).includes(nodeEnv as AppEnvironment["nodeEnv"])) {
    throw new Error("NODE_ENV must be development, test, or production");
  }
  const databaseUrl = required(env, "DATABASE_URL", "file:../../data/ai-school.db");
  if (!databaseUrl.startsWith("file:")) throw new Error("DATABASE_URL must use a local SQLite file URL");
  return {
    nodeEnv: nodeEnv as AppEnvironment["nodeEnv"],
    port: integer(required(env, "API_PORT", "4000"), "API_PORT"),
    databaseUrl,
    mediaRoot: required(env, "MEDIA_ROOT", "./media"),
    backupRoot: required(env, "BACKUP_ROOT", "./backups"),
    logLevel: required(env, "LOG_LEVEL", "info"),
    trustProxy: integer(required(env, "TRUST_PROXY", "1"), "TRUST_PROXY"),
    databaseBusyTimeoutMs: integer(required(env, "DATABASE_BUSY_TIMEOUT_MS", "5000"), "DATABASE_BUSY_TIMEOUT_MS"),
  };
};
