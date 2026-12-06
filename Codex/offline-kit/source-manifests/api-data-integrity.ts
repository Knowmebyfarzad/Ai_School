import { createHash, timingSafeEqual } from "node:crypto";
import { createReadStream } from "node:fs";

export const sha256Hex = (value: string | Buffer) => createHash("sha256").update(value).digest("hex");

export const sha256File = (path: string) => new Promise<string>((resolve, reject) => {
  const hash = createHash("sha256");
  const stream = createReadStream(path);
  stream.on("data", (chunk: string | Buffer) => hash.update(chunk));
  stream.on("error", reject);
  stream.on("end", () => resolve(hash.digest("hex")));
});

export const verifySha256 = (value: string | Buffer, expectedHex: string) => {
  const actual = Buffer.from(sha256Hex(value), "ascii");
  const expected = Buffer.from(expectedHex, "ascii");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
};
