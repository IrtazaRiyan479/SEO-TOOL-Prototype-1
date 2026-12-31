import { prisma } from "@/server/db/client";
import { pluginPages, pluginWrite } from "@/server/adapters/wordpress/client";
import { submitIndexNow } from "@/server/adapters/indexnow/client";
import { readConnectionSecret } from "@/server/services/connections";
import { AppError } from "@/server/http/errors";
import { writeAudit } from "@/server/services/audit-log";

export async function proposeFix(input: {
  workspaceId: string;
  siteId: string;
  pageUrl: string;
  field: string;
  proposedValue: string;
  actorId: string;
}) {
  const page = await prisma.wpPage.findFirst({
    where: { siteId: input.siteId, url: input.pageUrl },
  });
  const oldValue =
    input.field === "title"
      ? page?.rankMathTitle
      : input.field === "description"
        ? page?.rankMathDescription
        : input.field === "focusKeyword"
          ? page?.focusKeyword
          : input.field === "canonical"
            ? page?.canonical
            : input.field === "robots"
              ? page?.robots
              : null;
  return prisma.fix.create({
    data: {
      workspaceId: input.workspaceId,
      siteId: input.siteId,
      pageUrl: input.pageUrl,
      field: input.field,
      oldValue: oldValue ?? null,
      proposedValue: input.proposedValue,
      createdById: input.actorId,
    },
  });
}

export async function applyFix(workspaceId: string, fixId: string, actorId: string, ip?: string) {
  const fix = await prisma.fix.findFirst({ where: { id: fixId, workspaceId }, include: { site: true } });
  if (!fix) throw new AppError("Fix not found", 404, "NOT_FOUND");
  const page = await prisma.wpPage.findFirst({ where: { siteId: fix.siteId, url: fix.pageUrl } });
  if (page?.locked) throw new AppError("Page is locked", 409, "LOCKED");
  const version = fix.site.pluginOk ? fix.site.pluginVersion : null;
  if (!version) throw new AppError("plugin required", 409, "PLUGIN_REQUIRED");

  const connection = await readConnectionSecret(workspaceId, "WORDPRESS", fix.siteId);
  if (!connection) throw new AppError("WordPress is not connected", 400, "WP_DISCONNECTED");
  const creds = JSON.parse(connection.secret) as { username: string; password: string };

  const live = await pluginPages(fix.site.url, creds.username, creds.password);
  const livePage = ((live?.pages ?? []) as Array<Record<string, unknown>>).find(
    (item) => item.url === fix.pageUrl
  );
  const liveValue =
    fix.field === "title"
      ? livePage?.rankMathTitle
      : fix.field === "description"
        ? livePage?.rankMathDescription
        : fix.field === "focusKeyword"
          ? livePage?.focusKeyword
          : fix.field === "canonical"
            ? livePage?.canonical
            : livePage?.robots;
  if ((liveValue ?? null) !== (fix.oldValue ?? null) && livePage) {
    throw new AppError("Remote value changed. Refresh and propose again.", 409, "STALE");
  }

  await prisma.fixBackup.create({
    data: { fixId: fix.id, snapshot: (livePage ?? page ?? {}) as object },
  });

  await pluginWrite(fix.site.url, creds.username, creds.password, {
    wpId: livePage?.wpId ?? page?.wpId,
    type: livePage?.type ?? page?.type,
    field: fix.field,
    value: fix.proposedValue,
  });

  const readBack = await pluginPages(fix.site.url, creds.username, creds.password);
  const confirmed = ((readBack?.pages ?? []) as Array<Record<string, unknown>>).find(
    (item) => item.url === fix.pageUrl
  );
  const confirmedValue =
    fix.field === "title"
      ? confirmed?.rankMathTitle
      : fix.field === "description"
        ? confirmed?.rankMathDescription
        : fix.field === "focusKeyword"
          ? confirmed?.focusKeyword
          : fix.field === "canonical"
            ? confirmed?.canonical
            : confirmed?.robots;

  if (String(confirmedValue ?? "") !== String(fix.proposedValue ?? "")) {
    await prisma.fix.update({ where: { id: fix.id }, data: { status: "FAILED" } });
    throw new AppError("Read-back did not match the proposed value", 502, "READBACK");
  }

  await prisma.fix.update({
    where: { id: fix.id },
    data: { status: "APPLIED", approvedById: actorId, appliedAt: new Date() },
  });

  const indexConn = await readConnectionSecret(workspaceId, "INDEXNOW", fix.siteId);
  const key = indexConn?.secret || process.env.INDEXNOW_KEY;
  if (key) {
    const host = new URL(fix.site.url).host;
    const submitted = await submitIndexNow({
      host,
      key,
      keyLocation: process.env.INDEXNOW_KEY_LOCATION,
      urlList: [fix.pageUrl],
    });
    await prisma.indexNowLog.create({
      data: {
        siteId: fix.siteId,
        url: fix.pageUrl,
        httpStatus: submitted.status,
        body: submitted.body,
        result: submitted.accepted ? "ACCEPTED" : "REJECTED",
      },
    });
  }

  await writeAudit({
    workspaceId,
    actorId,
    action: "fix.approve",
    entity: "fix",
    entityId: fix.id,
    after: { field: fix.field, value: fix.proposedValue },
    ip,
  });

  return { ok: true };
}

export async function undoFix(workspaceId: string, fixId: string, actorId: string, ip?: string) {
  const fix = await prisma.fix.findFirst({
    where: { id: fixId, workspaceId },
    include: { site: true, backups: { orderBy: { createdAt: "desc" }, take: 1 } },
  });
  if (!fix) throw new AppError("Fix not found", 404, "NOT_FOUND");
  const backup = fix.backups[0];
  if (!backup) throw new AppError("No backup stored", 409, "NO_BACKUP");
  const connection = await readConnectionSecret(workspaceId, "WORDPRESS", fix.siteId);
  if (!connection) throw new AppError("WordPress is not connected", 400, "WP_DISCONNECTED");
  const creds = JSON.parse(connection.secret) as { username: string; password: string };
  const snapshot = backup.snapshot as Record<string, unknown>;
  const restoreValue =
    fix.field === "title"
      ? snapshot.rankMathTitle
      : fix.field === "description"
        ? snapshot.rankMathDescription
        : fix.field === "focusKeyword"
          ? snapshot.focusKeyword
          : fix.field === "canonical"
            ? snapshot.canonical
            : snapshot.robots;
  await pluginWrite(fix.site.url, creds.username, creds.password, {
    wpId: snapshot.wpId,
    type: snapshot.type,
    field: fix.field,
    value: restoreValue ?? "",
  });
  await prisma.fix.update({ where: { id: fix.id }, data: { status: "UNDONE" } });
  await writeAudit({
    workspaceId,
    actorId,
    action: "fix.undo",
    entity: "fix",
    entityId: fix.id,
    before: { value: fix.proposedValue },
    after: { value: restoreValue },
    ip,
  });
  return { ok: true };
}

export async function rejectFix(workspaceId: string, fixId: string, actorId: string) {
  const fix = await prisma.fix.findFirst({ where: { id: fixId, workspaceId } });
  if (!fix) throw new AppError("Fix not found", 404, "NOT_FOUND");
  await prisma.fix.update({ where: { id: fix.id }, data: { status: "REJECTED" } });
  await writeAudit({
    workspaceId,
    actorId,
    action: "fix.reject",
    entity: "fix",
    entityId: fix.id,
  });
}
