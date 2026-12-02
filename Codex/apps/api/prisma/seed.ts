import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client.js";

const url = process.env.DATABASE_URL ?? "file:../../data/ai-school.db";
const database = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });

await database.$transaction([
  database.locale.upsert({
    where: { code: "en" },
    update: { displayName: "English", nativeName: "English", direction: "LTR", isEnabled: true, isDefault: true, sortOrder: 1 },
    create: { code: "en", displayName: "English", nativeName: "English", direction: "LTR", isEnabled: true, isDefault: true, sortOrder: 1 },
  }),
  database.locale.upsert({
    where: { code: "fa" },
    update: { displayName: "Persian", nativeName: "فارسی", direction: "RTL", isEnabled: true, isDefault: false, sortOrder: 2 },
    create: { code: "fa", displayName: "Persian", nativeName: "فارسی", direction: "RTL", isEnabled: true, isDefault: false, sortOrder: 2 },
  }),
]);

await database.$disconnect();
