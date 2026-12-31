import { prisma } from "@/server/db/client";
import { bingAdapter, parseBingDate } from "@/server/adapters/bing/client";
import { readConnectionSecret } from "@/server/services/connections";
import { AppError } from "@/server/http/errors";
import { isoDate } from "@/server/domain/dates";

function inWindow(date: Date | null, start: Date, end: Date) {
  if (!date) return false;
  return date >= start && date <= end;
}

export async function syncBing(workspaceId: string, siteId: string, start: Date, end: Date) {
  const site = await prisma.site.findFirst({ where: { id: siteId, workspaceId } });
  if (!site) throw new AppError("Site not found", 404, "NOT_FOUND");
  const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId } });
  if (workspace?.isSample) {
    throw new AppError("Live Bing sync cannot run on the SAMPLE workspace", 409, "SAMPLE_LOCKED");
  }
  const connection =
    (await readConnectionSecret(workspaceId, "BING", siteId)) ||
    (await readConnectionSecret(workspaceId, "BING", null));
  const apiKey = connection?.secret || process.env.BING_WEBMASTER_API_KEY;
  if (!apiKey) throw new AppError("Bing is not connected", 400, "BING_DISCONNECTED");

  const siteUrl = site.bingSiteUrl || site.url;
  const retrievedAt = new Date();

  const traffic = await bingAdapter.getRankAndTrafficStats(apiKey, siteUrl);
  const queries = await bingAdapter.getQueryStats(apiKey, siteUrl);
  const pages = await bingAdapter.getPageStats(apiKey, siteUrl);
  const crawl = await bingAdapter.getCrawlIssues(apiKey, siteUrl);
  const feeds = await bingAdapter.getFeeds(apiKey, siteUrl);

  const trafficRaw = await prisma.rawPayload.create({
    data: { workspaceId, source: "bing", method: "GetRankAndTrafficStats", body: traffic.raw as object },
  });
  const queryRaw = await prisma.rawPayload.create({
    data: { workspaceId, source: "bing", method: "GetQueryStats", body: queries.raw as object },
  });
  const pageRaw = await prisma.rawPayload.create({
    data: { workspaceId, source: "bing", method: "GetPageStats", body: pages.raw as object },
  });

  await prisma.bingDailyStat.deleteMany({ where: { siteId, windowStart: start, windowEnd: end } });
  await prisma.bingQueryStat.deleteMany({ where: { siteId, windowStart: start, windowEnd: end } });
  await prisma.bingPageStat.deleteMany({ where: { siteId, windowStart: start, windowEnd: end } });

  for (const row of traffic.data ?? []) {
    const date = parseBingDate(row.Date);
    if (!inWindow(date, start, end) || !date) continue;
    await prisma.bingDailyStat.create({
      data: {
        siteId,
        date,
        clicks: row.Clicks ?? null,
        impressions: row.Impressions ?? null,
        source: "bing",
        retrievedAt,
        windowStart: start,
        windowEnd: end,
        rawPayloadId: trafficRaw.id,
      },
    });
  }

  for (const row of queries.data ?? []) {
    const date = parseBingDate(row.Date);
    if (date && !inWindow(date, start, end)) continue;
    await prisma.bingQueryStat.create({
      data: {
        siteId,
        query: row.Query || "",
        clicks: row.Clicks ?? null,
        impressions: row.Impressions ?? null,
        avgClickPosition: row.AvgClickPosition ?? null,
        avgImpressionPosition: row.AvgImpressionPosition ?? null,
        source: "bing",
        retrievedAt,
        windowStart: start,
        windowEnd: end,
        rawPayloadId: queryRaw.id,
      },
    });
  }

  for (const row of pages.data ?? []) {
    const date = parseBingDate(row.Date);
    if (date && !inWindow(date, start, end)) continue;
    const pageUrl = row.Query || "";
    await prisma.bingPageStat.create({
      data: {
        siteId,
        pageUrl,
        clicks: row.Clicks ?? null,
        impressions: row.Impressions ?? null,
        avgClickPosition: row.AvgClickPosition ?? null,
        avgImpressionPosition: row.AvgImpressionPosition ?? null,
        source: "bing",
        retrievedAt,
        windowStart: start,
        windowEnd: end,
        rawPayloadId: pageRaw.id,
      },
    });
    try {
      const info = await bingAdapter.getUrlInfo(apiKey, siteUrl, pageUrl);
      await prisma.bingUrlInfo.upsert({
        where: { siteId_url: { siteId, url: pageUrl } },
        update: {
          httpStatus: info.data?.HttpStatus ?? null,
          lastCrawledDate: parseBingDate(info.data?.LastCrawledDate),
          isIndexed: info.data?.IsPage ?? null,
          source: "bing",
          retrievedAt,
        },
        create: {
          siteId,
          url: pageUrl,
          httpStatus: info.data?.HttpStatus ?? null,
          lastCrawledDate: parseBingDate(info.data?.LastCrawledDate),
          isIndexed: info.data?.IsPage ?? null,
          source: "bing",
          retrievedAt,
        },
      });
    } catch {
      // URL info is optional per page; missing stays Not available.
    }
  }

  await prisma.bingCrawlIssue.deleteMany({ where: { siteId } });
  for (const row of crawl.data ?? []) {
    await prisma.bingCrawlIssue.create({
      data: {
        siteId,
        url: row.Url || "",
        httpCode: row.HttpCode ?? null,
        issues: row.Issues ?? null,
        inLinks: row.InLinks ?? null,
        source: "bing",
        retrievedAt,
      },
    });
  }

  await prisma.bingFeed.deleteMany({ where: { siteId } });
  for (const row of feeds.data ?? []) {
    await prisma.bingFeed.create({
      data: {
        siteId,
        url: row.Url || "",
        status: row.Status ?? null,
        urlCount: row.UrlCount ?? null,
        lastCrawled: parseBingDate(row.LastCrawled),
        source: "bing",
        retrievedAt,
      },
    });
  }

  await prisma.site.update({ where: { id: siteId }, data: { lastSyncAt: retrievedAt } });
  if (connection?.row) {
    await prisma.connection.update({
      where: { id: connection.row.id },
      data: { lastSuccessAt: retrievedAt, lastError: null, lastUsedAt: retrievedAt },
    });
  }

  return {
    windowStart: isoDate(start),
    windowEnd: isoDate(end),
    queries: queries.data?.length ?? 0,
    pages: pages.data?.length ?? 0,
  };
}
