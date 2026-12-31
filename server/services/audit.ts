import { prisma } from "@/server/db/client";
import {
  DESCRIPTION_MAX,
  DESCRIPTION_MIN,
  TITLE_MAX,
  TITLE_MIN,
  keywordPresent,
  lengthIssue,
} from "@/server/domain/audit-rules";
import { cannibalizationWinner, normalizeKeyword } from "@/server/domain/cannibalization";
import { severityForRule } from "@/server/domain/severity";
import { ctrFromSameSource } from "@/server/domain/metrics";

function shingles(text: string, size = 5) {
  const tokens = text.toLowerCase().replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean);
  const set = new Set<string>();
  for (let i = 0; i <= tokens.length - size; i += 1) {
    set.add(tokens.slice(i, i + size).join(" "));
  }
  return set;
}

function jaccard(a: Set<string>, b: Set<string>) {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const item of a) if (b.has(item)) inter += 1;
  return inter / (a.size + b.size - inter);
}

export async function auditSite(workspaceId: string, siteId: string) {
  const site = await prisma.site.findFirst({ where: { id: siteId, workspaceId } });
  if (!site) throw new Error("Site not found");
  const workspace = await prisma.workspace.findUniqueOrThrow({ where: { id: workspaceId } });
  const pages = await prisma.wpPage.findMany({ where: { siteId } });
  const queryStats = await prisma.bingQueryStat.findMany({ where: { siteId } });
  const pageStats = await prisma.bingPageStat.findMany({ where: { siteId } });
  const crawlIssues = await prisma.bingCrawlIssue.findMany({ where: { siteId } });

  await prisma.issue.deleteMany({ where: { siteId, status: "OPEN" } });

  const findings: Array<{
    pageUrl?: string;
    ruleId: string;
    title: string;
    evidence: Record<string, unknown>;
  }> = [];

  const titles = new Map<string, string[]>();
  for (const page of pages) {
    const title = page.rankMathTitle || page.title;
    const titleState = lengthIssue(title, TITLE_MIN, TITLE_MAX);
    if (titleState) {
      findings.push({
        pageUrl: page.url,
        ruleId: titleState === "missing" ? "title_missing" : "title_length",
        title: `Meta title is ${titleState}`,
        evidence: { title, length: title?.length ?? 0, min: TITLE_MIN, max: TITLE_MAX },
      });
    }
    const descState = lengthIssue(page.rankMathDescription, DESCRIPTION_MIN, DESCRIPTION_MAX);
    if (descState) {
      findings.push({
        pageUrl: page.url,
        ruleId: descState === "missing" ? "description_missing" : "description_length",
        title: `Meta description is ${descState}`,
        evidence: {
          description: page.rankMathDescription,
          min: DESCRIPTION_MIN,
          max: DESCRIPTION_MAX,
        },
      });
    }
    if (!page.focusKeyword) {
      findings.push({
        pageUrl: page.url,
        ruleId: "focus_keyword_missing",
        title: "Focus keyword missing",
        evidence: { url: page.url },
      });
    }
    const headings = (page.headings as Array<{ level: number; text: string }> | null) ?? [];
    const h1s = headings.filter((item) => item.level === 1);
    if (h1s.length > 1) {
      findings.push({
        pageUrl: page.url,
        ruleId: "multiple_h1",
        title: "Multiple H1 headings",
        evidence: { count: h1s.length },
      });
    }
    if (page.focusKeyword && h1s[0] && !keywordPresent(h1s[0].text, page.focusKeyword)) {
      findings.push({
        pageUrl: page.url,
        ruleId: "h1_keyword",
        title: "Focus keyword missing from H1",
        evidence: { h1: h1s[0].text, keyword: page.focusKeyword },
      });
    }
    const images = (page.images as Array<{ src: string; alt: string | null }> | null) ?? [];
    for (const image of images) {
      if (!image.alt) {
        findings.push({
          pageUrl: page.url,
          ruleId: "missing_alt",
          title: "Image missing alt text",
          evidence: { src: image.src },
        });
      }
    }
    if (page.robots?.toLowerCase().includes("noindex")) {
      findings.push({
        pageUrl: page.url,
        ruleId: "noindex_wanted",
        title: "Page is set to noindex",
        evidence: { robots: page.robots },
      });
    }
    if (title) {
      const key = title.trim().toLowerCase();
      titles.set(key, [...(titles.get(key) ?? []), page.url]);
    }
  }

  for (const [title, urls] of titles) {
    if (urls.length > 1) {
      findings.push({
        ruleId: "duplicate_money_page",
        title: "Duplicate titles on the same site",
        evidence: { title, urls },
      });
    }
  }

  for (let i = 0; i < pages.length; i += 1) {
    for (let j = i + 1; j < pages.length; j += 1) {
      const score = jaccard(shingles(pages[i].contentHtml || ""), shingles(pages[j].contentHtml || ""));
      if (score >= workspace.similarityThreshold) {
        findings.push({
          pageUrl: pages[i].url,
          ruleId: "near_duplicate",
          title: "Near-duplicate body copy",
          evidence: { score, comparedUrl: pages[j].url, method: "5-word shingles + Jaccard" },
        });
      }
    }
  }

  const byKeyword = new Map<string, typeof queryStats>();
  for (const row of queryStats) {
    const key = normalizeKeyword(row.query);
    byKeyword.set(key, [...(byKeyword.get(key) ?? []), row]);
  }
  for (const [keyword, rows] of byKeyword) {
    const urls = new Map<string, { clicks: number | null; position: number | null; impressions: number | null }>();
    for (const row of rows) {
      if (!row.pageUrl) continue;
      urls.set(row.pageUrl, {
        clicks: row.clicks,
        position: row.avgImpressionPosition,
        impressions: row.impressions,
      });
    }
    const result = cannibalizationWinner(
      [...urls.entries()].map(([url, stat]) => ({ url, ...stat }))
    );
    if (result.cannibalized) {
      findings.push({
        ruleId: "cannibalization",
        title: `Cannibalization for "${keyword}"`,
        evidence: { keyword, winner: result.winner, urls: [...urls.keys()] },
      });
    }
  }

  const inbound = new Set<string>();
  for (const page of pages) {
    const links = (page.links as Array<{ href: string; internal: boolean }> | null) ?? [];
    for (const link of links) {
      if (link.internal) inbound.add(link.href);
    }
  }
  for (const page of pages) {
    if (!inbound.has(page.url) && pages.length > 1) {
      findings.push({
        pageUrl: page.url,
        ruleId: "orphan_money",
        title: "Orphan page: no internal link from another synced page",
        evidence: { url: page.url },
      });
    }
  }

  for (const issue of crawlIssues) {
    findings.push({
      pageUrl: issue.url,
      ruleId: "crawl_issue",
      title: issue.issues || "Bing crawl issue",
      evidence: { httpCode: issue.httpCode, inLinks: issue.inLinks },
    });
  }

  const medianCtr = (() => {
    const values = pageStats
      .map((row) =>
        ctrFromSameSource({
          clicks: row.clicks,
          impressions: row.impressions,
          clicksSource: row.source,
          impressionsSource: row.source,
          clicksWindow: row.windowStart.toISOString(),
          impressionsWindow: row.windowStart.toISOString(),
        })
      )
      .filter((value): value is number => value !== null)
      .sort((a, b) => a - b);
    if (values.length === 0) return null;
    return values[Math.floor(values.length / 2)];
  })();

  for (const row of pageStats) {
    const ctr = ctrFromSameSource({
      clicks: row.clicks,
      impressions: row.impressions,
      clicksSource: row.source,
      impressionsSource: row.source,
      clicksWindow: `${row.windowStart.toISOString()}_${row.windowEnd.toISOString()}`,
      impressionsWindow: `${row.windowStart.toISOString()}_${row.windowEnd.toISOString()}`,
    });
    if (
      row.impressions !== null &&
      row.impressions >= workspace.impressionThreshold &&
      ctr !== null &&
      medianCtr !== null &&
      ctr < medianCtr
    ) {
      findings.push({
        pageUrl: row.pageUrl,
        ruleId: "weak_ctr",
        title: "High impressions and weak CTR",
        evidence: {
          impressions: row.impressions,
          ctr,
          medianCtr,
          rule: `impressions >= ${workspace.impressionThreshold} and CTR below site median`,
        },
      });
    }
  }

  for (const finding of findings) {
    await prisma.issue.create({
      data: {
        workspaceId,
        siteId,
        pageUrl: finding.pageUrl,
        ruleId: finding.ruleId,
        title: finding.title,
        severity: severityForRule(finding.ruleId),
        evidence: finding.evidence as object,
      },
    });
  }

  return { count: findings.length };
}
