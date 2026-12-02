import { access, copyFile, rename } from "node:fs/promises";
import Database from "better-sqlite3";
import { resolveFileDatabase } from "./database-paths.mjs";

const [backupPath, confirmation] = process.argv.slice(2);
if (!backupPath || confirmation !== "--confirm-offline") {
  throw new Error("Usage: npm run db:restore -- <backup.db> --confirm-offline (API must be stopped)");
}
await access(backupPath);
const backup = new Database(backupPath, { readonly: true, fileMustExist: true });
try {
  const result = backup.pragma("integrity_check", { simple: true });
  if (result !== "ok") throw new Error(`Backup integrity check failed: ${String(result)}`);
} finally {
  backup.close();
}

const target = resolveFileDatabase();
const safetyCopy = `${target}.pre-restore-${Date.now()}`;
try {
  await rename(target, safetyCopy);
} catch (error) {
  if (error?.code !== "ENOENT") throw error;
}
await copyFile(backupPath, target);
const restored = new Database(target, { readonly: true, fileMustExist: true });
try {
  const result = restored.pragma("integrity_check", { simple: true });
  if (result !== "ok") throw new Error(`Restored database integrity check failed: ${String(result)}`);
} finally {
  restored.close();
}
console.log(JSON.stringify({ restored: target, previousDatabase: safetyCopy }));
