import ExcelJS from "exceljs";

import { prisma } from "@/server/db/client";

function addSheet(
  workbook: ExcelJS.Workbook,
  name: string,
  columns: string[],
  rows: Array<Record<string, unknown>>
) {
  const sheet = workbook.addWorksheet(name);
  sheet.columns = columns.map((key) => ({ header: key, key, width: 24 }));
  for (const row of rows) sheet.addRow(row);
}

export async function buildWorkbook(workspaceId: string) {
  const workbook = new ExcelJS.Workbook();
  const asOf = new Date().toISOString();
  addSheet(workbook, "Readme", ["note", "source", "as_of"], [
    {
      note: "Orbit Rank export. Missing values are blank, not guessed.",
      source: "orbit-rank",
      as_of: asOf,
    },
  ]);

  const sites = await prisma.site.findMany({ where: { workspaceId } });
  addSheet(
    workbook,
    "Sites",
    ["id", "name", "url", "source", "as_of"],
    sites.map((site) => ({
      id: site.id,
      name: site.name,
      url: site.url,
      source: "workspace",
      as_of: asOf,
    }))
  );

  const pages = await prisma.wpPage.findMany({
    where: { site: { workspaceId } },
  });
  addSheet(
    workbook,
    "Pages",
    ["url", "title", "focusKeyword", "source", "as_of"],
    pages.map((page) => ({
      url: page.url,
      title: page.rankMathTitle || page.title,
      focusKeyword: page.focusKeyword,
      source: page.source,
      as_of: page.retrievedAt.toISOString(),
    }))
  );

  const queries = await prisma.bingQueryStat.findMany({
    where: { site: { workspaceId } },
  });
  addSheet(
    workbook,
    "Queries",
    ["query", "clicks", "impressions", "position", "source", "as_of"],
    queries.map((row) => ({
      query: row.query,
      clicks: row.clicks,
      impressions: row.impressions,
      position: row.avgImpressionPosition,
      source: row.source,
      as_of: row.retrievedAt.toISOString(),
    }))
  );

  const issues = await prisma.issue.findMany({ where: { workspaceId } });
  addSheet(
    workbook,
    "Issues",
    ["title", "severity", "status", "pageUrl", "source", "as_of"],
    issues.map((issue) => ({
      title: issue.title,
      severity: issue.severity,
      status: issue.status,
      pageUrl: issue.pageUrl,
      source: "audit",
      as_of: issue.updatedAt.toISOString(),
    }))
  );

  const fixes = await prisma.fix.findMany({ where: { workspaceId } });
  addSheet(
    workbook,
    "Fixes",
    ["pageUrl", "field", "status", "source", "as_of"],
    fixes.map((fix) => ({
      pageUrl: fix.pageUrl,
      field: fix.field,
      status: fix.status,
      source: "fixes",
      as_of: fix.updatedAt.toISOString(),
    }))
  );

  const logs = await prisma.indexNowLog.findMany({
    where: { site: { workspaceId } },
  });
  addSheet(
    workbook,
    "IndexNow",
    ["url", "result", "httpStatus", "source", "as_of"],
    logs.map((log) => ({
      url: log.url,
      result: log.result,
      httpStatus: log.httpStatus,
      source: "indexnow",
      as_of: log.createdAt.toISOString(),
    }))
  );

  const spend = await prisma.spendLedger.findMany({ where: { workspaceId } });
  addSheet(
    workbook,
    "Spend",
    ["provider", "feature", "amountUsd", "source", "as_of"],
    spend.map((row) => ({
      provider: row.provider,
      feature: row.feature,
      amountUsd: row.amountUsd,
      source: "ledger",
      as_of: row.createdAt.toISOString(),
    }))
  );

  return workbook;
}
