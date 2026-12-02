import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import Database from "better-sqlite3";
import { resolveBackupRoot, resolveFileDatabase } from "./database-paths.mjs";

const source = resolveFileDatabase();
const backupRoot = resolveBackupRoot();
await mkdir(backupRoot, { recursive: true });
const stamp = new Date().toISOString().replaceAll(":", "-").replaceAll(".", "-");
const destination = join(backupRoot, `ai-school-${stamp}.db`);
const database = new Database(source, { readonly: true, fileMustExist: true });
try {
  await database.backup(destination);
  const result = database.pragma("integrity_check", { simple: true });
  if (result !== "ok") throw new Error(`Source integrity check failed: ${String(result)}`);
} finally {
  database.close();
}
console.log(destination);
