import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const apiDirectory = fileURLToPath(new URL("..", import.meta.url));

export const resolveFileDatabase = (url = process.env.DATABASE_URL ?? "file:../../data/ai-school.db") => {
  if (!url.startsWith("file:")) throw new Error("DATABASE_URL must be a SQLite file URL");
  return resolve(apiDirectory, url.slice(5));
};

export const resolveBackupRoot = () => resolve(apiDirectory, process.env.BACKUP_ROOT ?? "../../backups");
