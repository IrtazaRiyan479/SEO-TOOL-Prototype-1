import { prisma } from "@/server/db/client";
import { decryptSecret, encryptSecret, maskHint } from "@/server/crypto/secrets";
import type { ConnectionKind } from "@/generated/prisma/client";

export async function upsertConnection(input: {
  workspaceId: string;
  kind: ConnectionKind;
  siteId?: string | null;
  secret: string;
  meta?: Record<string, unknown>;
}) {
  const existing = await prisma.connection.findFirst({
    where: {
      workspaceId: input.workspaceId,
      kind: input.kind,
      siteId: input.siteId ?? null,
    },
  });
  const data = {
    secretEnc: encryptSecret(input.secret),
    hint: maskHint(input.secret),
    status: "connected",
    lastUsedAt: new Date(),
    meta: (input.meta ?? {}) as object,
  };
  if (existing) {
    return prisma.connection.update({ where: { id: existing.id }, data });
  }
  return prisma.connection.create({
    data: {
      workspaceId: input.workspaceId,
      kind: input.kind,
      siteId: input.siteId ?? null,
      ...data,
    },
  });
}

export async function readConnectionSecret(
  workspaceId: string,
  kind: ConnectionKind,
  siteId?: string | null
) {
  const row = await prisma.connection.findFirst({
    where: { workspaceId, kind, siteId: siteId ?? null },
  });
  if (!row?.secretEnc) return null;
  return { row, secret: decryptSecret(row.secretEnc) };
}

export async function listConnections(workspaceId: string) {
  const rows = await prisma.connection.findMany({ where: { workspaceId } });
  return rows.map((row) => ({
    id: row.id,
    kind: row.kind,
    siteId: row.siteId,
    status: row.status,
    hint: row.hint,
    lastSuccessAt: row.lastSuccessAt,
    lastError: row.lastError,
    lastUsedAt: row.lastUsedAt,
  }));
}
