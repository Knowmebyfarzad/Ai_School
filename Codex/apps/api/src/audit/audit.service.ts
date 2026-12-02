import { Injectable } from "@nestjs/common";
import { DatabaseService } from "../database/database.service.js";

export type AuditEntry = {
  actorUserId?: string;
  actorType: "USER" | "ADMIN" | "SYSTEM";
  action: string;
  resourceType: string;
  resourceId?: string;
  outcome: "SUCCESS" | "DENIED" | "FAILED";
  requestId: string;
  ipSummary?: string;
  changes?: Record<string, unknown>;
};

@Injectable()
export class AuditService {
  constructor(private readonly database: DatabaseService) {}

  record(entry: AuditEntry) {
    const { changes, ...data } = entry;
    return this.database.auditLog.create({
      data: {
        ...data,
        changesJson: changes ? JSON.stringify(changes) : undefined,
      },
    });
  }
}
