import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { jsonError } from "@/server/http/errors";
import { isLongTail, isQuickWin } from "@/server/domain/audit-rules";
import { ctrFromSameSource } from "@/server/domain/metrics";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const url = new URL(request.url);
    const longTail = url.searchParams.get("longTail") === "1";
    const quickWins = url.searchParams.get("quickWins") === "1";
    const workspace = await prisma.workspace.findUniqueOrThrow({ where: { id: user.workspaceId } });
    const rows = await prisma.bingQueryStat.findMany({
      where: { site: { workspaceId: user.workspaceId } },
      include: { site: true },
    });
    const mapped = rows
      .map((row) => ({
        id: row.id,
        query: row.query,
        site: row.site.name,
        pageUrl: row.pageUrl,
        clicks: row.clicks,
        impressions: row.impressions,
        position: row.avgImpressionPosition,
        ctr: ctrFromSameSource({
          clicks: row.clicks,
          impressions: row.impressions,
          clicksSource: row.source,
          impressionsSource: row.source,
          clicksWindow: row.windowStart.toISOString(),
          impressionsWindow: row.windowStart.toISOString(),
        }),
        source: row.source,
        windowStart: row.windowStart.toISOString(),
        windowEnd: row.windowEnd.toISOString(),
        longTail: isLongTail(row.query),
        quickWin: isQuickWin(row.avgImpressionPosition, row.impressions, workspace.impressionThreshold),
        volume: null,
        difficulty: null,
      }))
      .filter((row) => (longTail ? row.longTail : true))
      .filter((row) => (quickWins ? row.quickWin : true));
    return Response.json({ rows: mapped });
  } catch (error) {
    return jsonError(error);
  }
}
