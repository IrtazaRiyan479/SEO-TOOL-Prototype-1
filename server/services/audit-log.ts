import { prisma } from "@/server/db/client";

export async function writeAudit(input: {
  workspaceId: string;
  actorId?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  before?: unknown;
  after?: unknown;
  ip?: string | null;
}) {
  await prisma.auditLog.create({
    data: {
      workspaceId: input.workspaceId,
      actorId: input.actorId ?? null,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId ?? null,
      before: input.before as object | undefined,
      after: input.after as object | undefined,
      ip: input.ip ?? null,
    },
  });
}
