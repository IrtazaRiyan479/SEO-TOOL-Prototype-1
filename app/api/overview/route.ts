import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { jsonError } from "@/server/http/errors";
import { resolveWindow, isoDate } from "@/server/domain/dates";
import { ctrFromSameSource } from "@/server/domain/metrics";

export async function GET() {
  try {
    const user = await requireUser();
    const workspace = await prisma.workspace.findUniqueOrThrow({ where: { id: user.workspaceId } });
    const window = resolveWindow(workspace.dateRangePreset, workspace.customStart, workspace.customEnd);
    const sites = await prisma.site.findMany({ where: { workspaceId: user.workspaceId } });
    const daily = await prisma.bingDailyStat.findMany({
      where: {
        site: { workspaceId: user.workspaceId },
        date: { gte: window.start, lte: window.end },
      },
    });
    const clicks = daily.length ? daily.reduce((sum, row) => sum + (row.clicks ?? 0), 0) : null;
    const impressions = daily.length ? daily.reduce((sum, row) => sum + (row.impressions ?? 0), 0) : null;
    const pageStats = await prisma.bingPageStat.findMany({
      where: { site: { workspaceId: user.workspaceId } },
    });
    const positions = pageStats
      .map((row) => row.avgImpressionPosition)
      .filter((value): value is number => value !== null);
    const avgPosition = positions.length
      ? positions.reduce((sum, value) => sum + value, 0) / positions.length
      : null;
    const ctr = ctrFromSameSource({
      clicks,
      impressions,
      clicksSource: daily[0]?.source ?? null,
      impressionsSource: daily[0]?.source ?? null,
      clicksWindow: daily[0] ? `${isoDate(window.start)}_${isoDate(window.end)}` : null,
      impressionsWindow: daily[0] ? `${isoDate(window.start)}_${isoDate(window.end)}` : null,
    });

    return Response.json({
      windowStart: isoDate(window.start),
      windowEnd: isoDate(window.end),
      source: daily[0]?.source ?? null,
      retrievedAt: daily[0]?.retrievedAt?.toISOString() ?? null,
      sites: sites.length,
      openHighIssues: await prisma.issue.count({
        where: { workspaceId: user.workspaceId, severity: "HIGH", status: "OPEN" },
      }),
      pendingApprovals: await prisma.fix.count({
        where: { workspaceId: user.workspaceId, status: "PROPOSED" },
      }),
      indexNowFailures: await prisma.indexNowLog.count({
        where: { site: { workspaceId: user.workspaceId }, result: "REJECTED" },
      }),
      clicks: daily.length ? clicks : null,
      impressions: daily.length ? impressions : null,
      avgPosition,
      ctr,
      series: daily.map((row) => ({
        date: isoDate(row.date),
        clicks: row.clicks,
        impressions: row.impressions,
      })),
      siteHealth: sites.map((site) => ({
        id: site.id,
        name: site.name,
        lastSyncAt: site.lastSyncAt,
        pluginOk: site.pluginOk,
      })),
      sample: workspace.isSample,
    });
  } catch (error) {
    return jsonError(error);
  }
}
