import { readFileSync } from "node:fs";
import { join } from "node:path";

const migrationRoot = new URL("../prisma/migrations/", import.meta.url);

export const applyMigrations = (database: { exec(sql: string): void }) => {
  for (const migration of ["20261201214342_phase_4_initial", "20261204230000_jwt_auth_security", "20261205000000_phase_5_6_completion", "20261210000000_phase_10_spotplayer_idempotency", "20261210010000_refresh_grace_window", "20261210020000_guest_carts"]) {
    database.exec(readFileSync(new URL(`${migration}/migration.sql`, migrationRoot), "utf8"));
  }
};
