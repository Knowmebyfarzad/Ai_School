import { Controller, Get } from "@nestjs/common";
import { DatabaseService } from "../database/database.service.js";

@Controller("health")
export class HealthController {
  constructor(private readonly database: DatabaseService) {}

  @Get("live")
  live() {
    return { status: "ok", service: "api", check: "liveness", timestamp: new Date().toISOString() };
  }

  @Get("ready")
  async ready() {
    await this.database.ping();
    const sqlite = await this.database.verifyRuntimeConfiguration();
    return { status: "ok", service: "api", check: "readiness", dependencies: { database: "ready", sqlite }, timestamp: new Date().toISOString() };
  }
}
