import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { hashPassword } from "../src/auth/password-hasher.js";

const url = process.env.DATABASE_URL ?? "file:../../data/ai-school.db";
const database = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });

await database.$transaction(async (transaction) => {
  await transaction.locale.upsert({
    where: { code: "en" },
    update: { displayName: "English", nativeName: "English", direction: "LTR", isEnabled: true, isDefault: true, sortOrder: 1 },
    create: { code: "en", displayName: "English", nativeName: "English", direction: "LTR", isEnabled: true, isDefault: true, sortOrder: 1 },
  });
  await transaction.locale.upsert({
    where: { code: "fa" },
    update: { displayName: "Persian", nativeName: "فارسی", direction: "RTL", isEnabled: true, isDefault: false, sortOrder: 2 },
    create: { code: "fa", displayName: "Persian", nativeName: "فارسی", direction: "RTL", isEnabled: true, isDefault: false, sortOrder: 2 },
  });

  const permissions = [
    ["admin.access", "Access the administration surface"],
    ["users.read", "Read user records"],
    ["users.status.manage", "Block or reactivate users"],
    ["sessions.read", "Read user sessions"],
    ["sessions.revoke", "Revoke user sessions"],
    ["roles.read", "Read role definitions"],
    ["roles.manage", "Manage roles and assignments"],
    ["catalog.read", "Read catalog records"],
    ["catalog.write", "Edit catalog records"],
    ["catalog.publish", "Publish catalog records"],
    ["orders.read", "Read orders"],
    ["payments.read", "Read redacted payment data"],
    ["payments.reconcile", "Reconcile provider payment results"],
    ["audit.read", "Read audit logs"],
    ["settings.manage", "Manage operational settings"],
  ] as const;
  const permissionRows = new Map<string, { id: string }>();
  for (const [code, description] of permissions) {
    const permission = await transaction.permission.upsert({ where: { code }, update: { description }, create: { code, description }, select: { id: true } });
    permissionRows.set(code, permission);
  }

  const rolePermissions: Record<string, readonly string[]> = {
    super_admin: permissions.map(([code]) => code),
    content_editor: ["admin.access", "catalog.read", "catalog.write", "catalog.publish"],
    support_agent: ["admin.access", "users.read", "sessions.read", "sessions.revoke", "orders.read", "audit.read"],
    finance_operator: ["admin.access", "orders.read", "payments.read", "payments.reconcile"],
  };
  for (const [code, permissionCodes] of Object.entries(rolePermissions)) {
    const role = await transaction.role.upsert({ where: { code }, update: { name: code.replaceAll("_", " "), isSystem: true }, create: { code, name: code.replaceAll("_", " "), isSystem: true }, select: { id: true } });
    for (const permissionCode of permissionCodes) {
      const permission = permissionRows.get(permissionCode);
      if (!permission) throw new Error(`Missing seeded permission: ${permissionCode}`);
      await transaction.rolePermission.upsert({ where: { roleId_permissionId: { roleId: role.id, permissionId: permission.id } }, update: {}, create: { roleId: role.id, permissionId: permission.id } });
    }
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLocaleLowerCase("en-US");
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    if (adminPassword.length < 12) throw new Error("SEED_ADMIN_PASSWORD must contain at least 12 characters");
    const adminRole = await transaction.role.findUniqueOrThrow({ where: { code: "super_admin" } });
    const admin = await transaction.user.upsert({
      where: { emailNormalized: adminEmail },
      update: { status: "ACTIVE", emailVerifiedAt: new Date(), passwordHash: await hashPassword(adminPassword) },
      create: { emailNormalized: adminEmail, emailDisplay: adminEmail, passwordHash: await hashPassword(adminPassword), status: "ACTIVE", emailVerifiedAt: new Date(), displayName: "Administrator" },
    });
    await transaction.userRole.upsert({ where: { userId_roleId: { userId: admin.id, roleId: adminRole.id } }, update: {}, create: { userId: admin.id, roleId: adminRole.id } });
  }
});

await database.$disconnect();
