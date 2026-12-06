import { createHmac, timingSafeEqual } from "node:crypto";

export type JwtTokenType = "access" | "refresh";

export type JwtClaims = {
  iss: string;
  aud: string;
  sub: string;
  sid: string;
  jti: string;
  typ: JwtTokenType;
  iat: number;
  exp: number;
  nbf?: number;
  roles?: string[];
  permissions?: string[];
};

const base64url = (value: string | Buffer) => Buffer.from(value).toString("base64url");
const parseJson = (value: string): unknown => JSON.parse(Buffer.from(value, "base64url").toString("utf8"));

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const isStringArray = (value: unknown): value is string[] => Array.isArray(value) && value.every((item) => typeof item === "string");

export const signJwt = (claims: Omit<JwtClaims, "iat" | "exp"> & { iat?: number; exp: number }, secret: string) => {
  const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64url(JSON.stringify({ ...claims, iat: claims.iat ?? Math.floor(Date.now() / 1000) }));
  const signingInput = `${header}.${payload}`;
  const signature = createHmac("sha256", secret).update(signingInput).digest();
  return `${signingInput}.${base64url(signature)}`;
};

export const verifyJwt = (token: string, secret: string, expected: { issuer: string; audience: string; type: JwtTokenType; clockSkewSeconds: number }): JwtClaims => {
  if (token.length > 8_192) throw new Error("JWT is too large");
  const parts = token.split(".");
  if (parts.length !== 3 || parts.some((part) => part.length === 0)) throw new Error("Malformed JWT");

  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  const expectedSignature = createHmac("sha256", secret).update(`${encodedHeader}.${encodedPayload}`).digest();
  const suppliedSignature = Buffer.from(encodedSignature!, "base64url");
  if (suppliedSignature.length !== expectedSignature.length || !timingSafeEqual(suppliedSignature, expectedSignature)) throw new Error("Invalid JWT signature");

  const header = parseJson(encodedHeader!);
  const payload = parseJson(encodedPayload!);
  if (!isRecord(header) || header.alg !== "HS256" || header.typ !== "JWT" || !isRecord(payload)) throw new Error("Invalid JWT header or payload");

  const now = Math.floor(Date.now() / 1000);
  const skew = Math.max(0, expected.clockSkewSeconds);
  const claims = payload as Partial<JwtClaims>;
  if (claims.iss !== expected.issuer || claims.aud !== expected.audience || claims.typ !== expected.type) throw new Error("JWT claims do not match this service");
  if (typeof claims.sub !== "string" || typeof claims.sid !== "string" || typeof claims.jti !== "string") throw new Error("JWT subject claims are invalid");
  if (!Number.isInteger(claims.iat) || !Number.isInteger(claims.exp) || claims.iat! > now + skew || claims.exp! <= now - skew) throw new Error("JWT is expired or not yet valid");
  if (claims.nbf !== undefined && (!Number.isInteger(claims.nbf) || claims.nbf > now + skew)) throw new Error("JWT is not yet valid");
  if (claims.roles !== undefined && !isStringArray(claims.roles)) throw new Error("JWT roles claim is invalid");
  if (claims.permissions !== undefined && !isStringArray(claims.permissions)) throw new Error("JWT permissions claim is invalid");

  return claims as JwtClaims;
};
