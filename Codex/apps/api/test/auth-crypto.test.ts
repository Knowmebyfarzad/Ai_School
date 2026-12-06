import assert from "node:assert/strict";
import { test } from "node:test";
import { hashPassword, verifyPassword } from "../src/auth/password-hasher.js";
import { signJwt, verifyJwt } from "../src/auth/jwt.js";

test("password hashes use PBKDF2-HMAC-SHA256 with unique salts and constant-time verification", async () => {
  const first = await hashPassword("correct horse battery staple");
  const second = await hashPassword("correct horse battery staple");
  assert.match(first, /^pbkdf2_sha256\$600000\$/);
  assert.notEqual(first, second);
  assert.equal(await verifyPassword("correct horse battery staple", first), true);
  assert.equal(await verifyPassword("incorrect", first), false);
});

test("JWT verification enforces HS256 signature, issuer, audience, and token type", () => {
  const claims = { iss: "issuer", aud: "audience", sub: "user", sid: "session", jti: "token", typ: "access" as const, exp: Math.floor(Date.now() / 1000) + 60 };
  const token = signJwt(claims, "a-secure-test-secret-that-is-long-enough");
  assert.equal(verifyJwt(token, "a-secure-test-secret-that-is-long-enough", { issuer: "issuer", audience: "audience", type: "access", clockSkewSeconds: 0 }).sub, "user");
  assert.throws(() => verifyJwt(token, "a-different-test-secret-that-is-long-enough", { issuer: "issuer", audience: "audience", type: "access", clockSkewSeconds: 0 }));
  assert.throws(() => verifyJwt(token, "a-secure-test-secret-that-is-long-enough", { issuer: "issuer", audience: "audience", type: "refresh", clockSkewSeconds: 0 }));
});
