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

  async list(query: { page?: number; pageSize?: number; action?: string; resourceType?: string; actorUserId?: string; outcome?: string }) {
    const page = Math.max(1, Math.floor(query.page ?? 1));
    const pageSize = Math.min(100, Math.max(1, Math.floor(query.pageSize ?? 50)));
    const where = {
      ...(query.action ? { action: query.action.trim() } : {}),
      ...(query.resourceType ? { resourceType: query.resourceType.trim() } : {}),
      ...(query.actorUserId ? { actorUserId: query.actorUserId.trim() } : {}),
      ...(query.outcome ? { outcome: query.outcome.trim() } : {}),
    };
    const [items, total] = await Promise.all([
      this.database.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize }),
      this.database.auditLog.count({ where }),
    ]);
    return { items: items.map((item) => ({ ...item, changes: item.changesJson ? this.parseChanges(item.changesJson) : null })), page, pageSize, total };
  }

  private parseChanges(value: string) {
    try { return JSON.parse(value); } catch { return { raw: value }; }
  }
}
