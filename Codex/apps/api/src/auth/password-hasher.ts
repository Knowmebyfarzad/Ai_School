import { pbkdf2, randomBytes, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const pbkdf2Async = promisify(pbkdf2);

export const PASSWORD_HASH_ALGORITHM = "pbkdf2_sha256";
export const PASSWORD_HASH_ITERATIONS = 600_000;
export const PASSWORD_HASH_KEY_LENGTH = 32;
export const PASSWORD_HASH_SALT_LENGTH = 32;

const MIN_SUPPORTED_ITERATIONS = 100_000;
const MAX_SUPPORTED_ITERATIONS = 2_000_000;

const derive = (password: string, salt: Buffer, iterations: number) =>
  pbkdf2Async(password, salt, iterations, PASSWORD_HASH_KEY_LENGTH, "sha256");

export const hashPassword = async (password: string) => {
  const salt = randomBytes(PASSWORD_HASH_SALT_LENGTH);
  const derivedKey = await derive(password, salt, PASSWORD_HASH_ITERATIONS);
  return [PASSWORD_HASH_ALGORITHM, PASSWORD_HASH_ITERATIONS, salt.toString("base64url"), derivedKey.toString("base64url")].join("$");
};

export const verifyPassword = async (password: string, storedHash: string) => {
  const parts = storedHash.split("$");
  if (parts.length !== 4 || parts[0] !== PASSWORD_HASH_ALGORITHM) return false;
  const iterations = Number.parseInt(parts[1] ?? "", 10);
  if (!Number.isSafeInteger(iterations) || iterations < MIN_SUPPORTED_ITERATIONS || iterations > MAX_SUPPORTED_ITERATIONS) return false;
  try {
    const salt = Buffer.from(parts[2] ?? "", "base64url");
    const expected = Buffer.from(parts[3] ?? "", "base64url");
    if (salt.length !== PASSWORD_HASH_SALT_LENGTH || expected.length !== PASSWORD_HASH_KEY_LENGTH) return false;
    const actual = await derive(password, salt, iterations);
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
};
