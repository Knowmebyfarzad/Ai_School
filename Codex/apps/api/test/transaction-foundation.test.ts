import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { after, before, test } from "node:test";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import Database from "better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client.js";

let directory: string;
let client: PrismaClient;

before(async () => {
  directory = await mkdtemp(join(tmpdir(), "ai-school-transaction-"));
  const databasePath = join(directory, "test.db");
  const database = new Database(databasePath);
  database.pragma("foreign_keys = ON");
  database.exec(readFileSync(new URL("../prisma/migrations/20261201214342_phase_4_initial/migration.sql", import.meta.url), "utf8"));
  database.close();

  client = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: `file:${databasePath}` }) });
  await client.$connect();
});

after(async () => {
  await client.$disconnect();
  await rm(directory, { recursive: true, force: true });
});

test("a committed transaction persists all related records", async () => {
  await client.$transaction(async (transaction) => {
    const user = await transaction.user.create({
      data: {
        id: "transaction-user",
        emailNormalized: "transaction@example.com",
        emailDisplay: "transaction@example.com",
        passwordHash: "phase-5-will-own-password-hashing",
      },
    });
    await transaction.securityEvent.create({
      data: {
        id: "transaction-event",
        userId: user.id,
        eventType: "FOUNDATION_TRANSACTION_TEST",
        outcome: "SUCCESS",
      },
    });
  });

  assert.equal(await client.user.count({ where: { id: "transaction-user" } }), 1);
  assert.equal(await client.securityEvent.count({ where: { id: "transaction-event" } }), 1);
});

test("a failed transaction rolls back every write", async () => {
  await assert.rejects(
    client.$transaction(async (transaction) => {
      await transaction.user.create({
        data: {
          id: "rollback-user",
          emailNormalized: "rollback@example.com",
          emailDisplay: "rollback@example.com",
          passwordHash: "phase-5-will-own-password-hashing",
        },
      });
      await transaction.auditLog.create({
        data: {
          id: "rollback-audit",
          actorType: "SYSTEM",
          action: "FOUNDATION_TRANSACTION_TEST",
          resourceType: "User",
          resourceId: "rollback-user",
          outcome: "FAILED",
          requestId: "transaction-test",
        },
      });
      throw new Error("force rollback");
    }),
    /force rollback/,
  );

  assert.equal(await client.user.count({ where: { id: "rollback-user" } }), 0);
  assert.equal(await client.auditLog.count({ where: { id: "rollback-audit" } }), 0);
});
