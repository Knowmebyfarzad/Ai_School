import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { after, before, test } from "node:test";
import Database from "better-sqlite3";

let directory: string;
let database: Database.Database;

before(async () => {
  directory = await mkdtemp(join(tmpdir(), "ai-school-db-"));
  database = new Database(join(directory, "test.db"));
  database.pragma("foreign_keys = ON");
  database.exec(readFileSync(new URL("../prisma/migrations/20261201214342_phase_4_initial/migration.sql", import.meta.url), "utf8"));
});

after(async () => {
  database.close();
  await rm(directory, { recursive: true, force: true });
});

test("migration creates the complete foundational schema", () => {
  const tables = database.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((row) => (row as { name: string }).name);
  for (const required of ["users", "packages", "orders", "payment_attempts", "enrollments", "audit_logs", "system_settings"]) {
    assert.ok(tables.includes(required), `missing table: ${required}`);
  }
});

test("foreign keys reject orphan records", () => {
  assert.throws(() => database.prepare("INSERT INTO sessions (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)").run("s1", "missing", "hash", new Date().toISOString()));
});

test("money constraints reject negative package prices", () => {
  assert.throws(() => database.prepare("INSERT INTO packages (id, slug, base_locale, price_toman, updated_at) VALUES (?, ?, ?, ?, ?)").run("p1", "invalid", "en", -1, new Date().toISOString()));
});

test("only one enabled default locale is accepted", () => {
  const insert = database.prepare("INSERT INTO locales (code, display_name, native_name, direction, is_enabled, is_default, updated_at) VALUES (?, ?, ?, ?, 1, 1, ?)");
  insert.run("en", "English", "English", "LTR", new Date().toISOString());
  assert.throws(() => insert.run("fa", "Persian", "فارسی", "RTL", new Date().toISOString()));
});
