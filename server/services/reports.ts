import { prisma } from "@/server/db/client";
import { previousWindow } from "@/server/domain/dates";
import { ctrFromSameSource } from "@/server/domain/metrics";

export async function generateWeeklyReport(workspaceId: string, weekStart: Date, weekEnd: Date) {
  const prev = previousWindow(weekStart, weekEnd);
  const fixes = await prisma.fix.findMany({
    where: {
      workspaceId,
      updatedAt: { gte: weekStart, lte: weekEnd },
      status: { in: ["APPLIED", "UNDONE"] },
    },
  });
  const highIssues = await prisma.issue.findMany({
    where: {
      workspaceId,
      severity: "HIGH",
      createdAt: { gte: weekStart, lte: weekEnd },
    },
  });
  const spend = await prisma.spendLedger.aggregate({
    where: { workspaceId, createdAt: { gte: weekStart, lte: weekEnd } },
    _sum: { amountUsd: true },
  });
  const workspace = await prisma.workspace.findUniqueOrThrow({ where: { id: workspaceId } });

  const urls = [];
  for (const fix of fixes) {
    const current = await prisma.bingPageStat.findFirst({
      where: { siteId: fix.siteId, pageUrl: fix.pageUrl, windowStart: weekStart, windowEnd: weekEnd },
    });
    const previous = await prisma.bingPageStat.findFirst({
      where: {
        siteId: fix.siteId,
        pageUrl: fix.pageUrl,
        windowStart: prev.start,
        windowEnd: prev.end,
      },
    });
    urls.push({
      url: fix.pageUrl,
      current: current
        ? {
            clicks: current.clicks,
            impressions: current.impressions,
            position: current.avgImpressionPosition,
            ctr: ctrFromSameSource({
              clicks: current.clicks,
              impressions: current.impressions,
              clicksSource: current.source,
              impressionsSource: current.source,
              clicksWindow: "current",
              impressionsWindow: "current",
            }),
            source: current.source,
          }
        : null,
      previous: previous
        ? {
            clicks: previous.clicks,
            impressions: previous.impressions,
            position: previous.avgImpressionPosition,
            source: previous.source,
          }
        : null,
    });
  }

  const payload = {
    weekStart: weekStart.toISOString(),
    weekEnd: weekEnd.toISOString(),
    previousStart: prev.start.toISOString(),
    previousEnd: prev.end.toISOString(),
    approved: fixes.filter((fix) => fix.status === "APPLIED").length,
    undone: fixes.filter((fix) => fix.status === "UNDONE").length,
    urls,
    newHighIssues: highIssues.length,
    spendUsd: spend._sum.amountUsd ?? 0,
    capUsd: workspace.monthlyCapUsd,
  };

  return prisma.report.create({
    data: { workspaceId, weekStart, weekEnd, payload },
  });
}
