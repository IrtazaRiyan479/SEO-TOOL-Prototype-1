import { prisma } from "@/server/db/client";
import { resolveWindow } from "@/server/domain/dates";
import { syncBing } from "@/server/services/bing-sync";
import { syncWordpress } from "@/server/services/wp-sync";
import { auditSite } from "@/server/services/audit";
import { applyFix, undoFix } from "@/server/services/fixes";
import { generateWeeklyReport } from "@/server/services/reports";
import { submitIndexNow } from "@/server/adapters/indexnow/client";
import { readConnectionSecret } from "@/server/services/connections";
import { spendHardStop } from "@/server/domain/spend";
import { AppError } from "@/server/http/errors";

export async function runJob(jobId: string) {
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) return;
  await prisma.job.update({
    where: { id: jobId },
    data: { status: "RUNNING", startedAt: new Date() },
  });
  try {
    const payload = (job.payload ?? {}) as Record<string, string>;
    if (job.type === "bing.sync" && job.siteId) {
      const workspace = await prisma.workspace.findUniqueOrThrow({ where: { id: job.workspaceId } });
      const window = resolveWindow(workspace.dateRangePreset, workspace.customStart, workspace.customEnd);
      await syncBing(job.workspaceId, job.siteId, window.start, window.end);
    } else if (job.type === "wp.sync" && job.siteId) {
      await syncWordpress(job.workspaceId, job.siteId);
    } else if (job.type === "audit.site" && job.siteId) {
      await auditSite(job.workspaceId, job.siteId);
    } else if (job.type === "fix.apply") {
      await applyFix(job.workspaceId, payload.fixId, payload.actorId);
    } else if (job.type === "fix.undo") {
      await undoFix(job.workspaceId, payload.fixId, payload.actorId);
    } else if (job.type === "report.weekly") {
      const end = new Date();
      const start = new Date();
      start.setDate(end.getDate() - 6);
      await generateWeeklyReport(job.workspaceId, start, end);
    } else if (job.type === "indexnow.submit" && job.siteId) {
      const site = await prisma.site.findFirstOrThrow({
        where: { id: job.siteId, workspaceId: job.workspaceId },
      });
      const conn = await readConnectionSecret(job.workspaceId, "INDEXNOW", job.siteId);
      const key = conn?.secret || process.env.INDEXNOW_KEY;
      if (!key) throw new AppError("IndexNow is not configured", 400, "INDEXNOW_MISSING");
      const submitted = await submitIndexNow({
        host: new URL(site.url).host,
        key,
        keyLocation: process.env.INDEXNOW_KEY_LOCATION,
        urlList: [payload.url],
      });
      await prisma.indexNowLog.create({
        data: {
          siteId: site.id,
          url: payload.url,
          httpStatus: submitted.status,
          body: submitted.body,
          result: submitted.accepted ? "ACCEPTED" : "REJECTED",
        },
      });
    } else if (job.type === "provider.research") {
      const spent = await prisma.spendLedger.aggregate({
        where: { workspaceId: job.workspaceId },
        _sum: { amountUsd: true },
      });
      const workspace = await prisma.workspace.findUniqueOrThrow({ where: { id: job.workspaceId } });
      if (spendHardStop(spent._sum.amountUsd ?? 0, workspace.monthlyCapUsd)) {
        throw new AppError("Monthly spend cap reached", 402, "SPEND_CAP");
      }
      throw new AppError("Paid provider is not configured", 400, "NOT_CONFIGURED");
    } else if (job.type === "gsc.sync") {
      // Optional. Skip cleanly when Google is not connected.
    }
    await prisma.job.update({
      where: { id: jobId },
      data: { status: "SUCCEEDED", finishedAt: new Date(), error: null },
    });
  } catch (error) {
    await prisma.job.update({
      where: { id: jobId },
      data: {
        status: "FAILED",
        finishedAt: new Date(),
        error: error instanceof Error ? error.message : "Job failed",
      },
    });
  }
}

export async function enqueueJob(input: {
  workspaceId: string;
  siteId?: string;
  type: string;
  payload?: Record<string, unknown>;
}) {
  const job = await prisma.job.create({
    data: {
      workspaceId: input.workspaceId,
      siteId: input.siteId,
      type: input.type,
      payload: (input.payload ?? {}) as object,
    },
  });

  if (process.env.REDIS_URL && process.env.JOBS_INLINE !== "true") {
    try {
      const { Queue } = await import("bullmq");
      const queue = new Queue("orbit-rank", { connection: { url: process.env.REDIS_URL } });
      await queue.add(input.type, { jobId: job.id });
      await queue.close();
      return job;
    } catch {
      // Redis unavailable: run inline so the operator still sees a finished or failed job row.
    }
  }

  await runJob(job.id);
  return prisma.job.findUniqueOrThrow({ where: { id: job.id } });
}
