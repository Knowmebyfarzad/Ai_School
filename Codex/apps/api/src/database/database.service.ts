import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client.js";
import { loadEnvironment } from "../config/environment.js";

type JournalModeRow = { journal_mode: string };
type ForeignKeysRow = { foreign_keys: bigint | number };
type BusyTimeoutRow = { timeout: bigint | number };

@Injectable()
export class DatabaseService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly expectedBusyTimeoutMs: number;

  constructor() {
    const env = loadEnvironment();
    super({ adapter: new PrismaBetterSqlite3({ url: env.databaseUrl }) });
    this.expectedBusyTimeoutMs = env.databaseBusyTimeoutMs;
  }

  async onModuleInit() {
    await this.$connect();
    await this.$executeRawUnsafe("PRAGMA foreign_keys = ON");
    await this.$queryRawUnsafe(`PRAGMA journal_mode = WAL`);
    await this.$executeRawUnsafe(`PRAGMA busy_timeout = ${this.expectedBusyTimeoutMs}`);
    await this.verifyRuntimeConfiguration();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  async verifyRuntimeConfiguration() {
    const [journal] = await this.$queryRawUnsafe<JournalModeRow[]>("PRAGMA journal_mode");
    const [foreignKeys] = await this.$queryRawUnsafe<ForeignKeysRow[]>("PRAGMA foreign_keys");
    const [busyTimeout] = await this.$queryRawUnsafe<BusyTimeoutRow[]>("PRAGMA busy_timeout");
    const actualTimeout = Number(busyTimeout?.timeout ?? 0);
    if (journal?.journal_mode.toLowerCase() !== "wal" || Number(foreignKeys?.foreign_keys ?? 0) !== 1 || actualTimeout !== this.expectedBusyTimeoutMs) {
      throw new Error("SQLite runtime safeguards are not active");
    }
    return { journalMode: "wal", foreignKeys: true, busyTimeoutMs: actualTimeout };
  }

  async ping() {
    await this.$queryRawUnsafe("SELECT 1");
  }
}
