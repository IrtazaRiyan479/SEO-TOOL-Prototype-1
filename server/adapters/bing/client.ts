import { httpJson } from "@/server/http/client";
import { AppError } from "@/server/http/errors";

const DEFAULT_BASE = "https://ssl.bing.com/webmaster/api.svc/json";

export interface BingQueryStatsRow {
  Query?: string;
  Clicks?: number;
  Impressions?: number;
  AvgClickPosition?: number;
  AvgImpressionPosition?: number;
  Date?: string;
}

export interface BingTrafficRow {
  Date?: string;
  Clicks?: number;
  Impressions?: number;
}

export interface BingSiteRow {
  Url?: string;
  IsVerified?: boolean;
}

function baseUrl() {
  return process.env.BING_API_BASE || DEFAULT_BASE;
}

export function parseBingDate(value?: string | null): Date | null {
  if (!value) return null;
  const match = /\/Date\((\d+)([+-]\d+)?\)\//.exec(value);
  if (match) return new Date(Number(match[1]));
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

async function bingGet<T>(method: string, params: Record<string, string>, apiKey: string) {
  const url = new URL(`${baseUrl()}/${method}`);
  url.searchParams.set("apikey", apiKey);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  const result = await httpJson<{ d?: T; ErrorCode?: number; Message?: string }>(url.toString(), {
    method: "GET",
  });
  if (result.status >= 400 || result.body?.ErrorCode) {
    throw new AppError(
      result.body?.Message || `Bing ${method} failed with HTTP ${result.status}`,
      502,
      "BING_ERROR"
    );
  }
  return { data: (result.body?.d ?? result.body) as T, raw: result.body, status: result.status };
}

export const bingAdapter = {
  getUserSites(apiKey: string) {
    return bingGet<BingSiteRow[]>("GetUserSites", {}, apiKey);
  },
  getRankAndTrafficStats(apiKey: string, siteUrl: string) {
    return bingGet<BingTrafficRow[]>("GetRankAndTrafficStats", { siteUrl }, apiKey);
  },
  getQueryStats(apiKey: string, siteUrl: string) {
    return bingGet<BingQueryStatsRow[]>("GetQueryStats", { siteUrl }, apiKey);
  },
  getPageStats(apiKey: string, siteUrl: string) {
    return bingGet<BingQueryStatsRow[]>("GetPageStats", { siteUrl }, apiKey);
  },
  getPageQueryStats(apiKey: string, siteUrl: string, page: string) {
    return bingGet<BingQueryStatsRow[]>("GetPageQueryStats", { siteUrl, page }, apiKey);
  },
  getQueryPageStats(apiKey: string, siteUrl: string, query: string) {
    return bingGet<BingQueryStatsRow[]>("GetQueryPageStats", { siteUrl, query }, apiKey);
  },
  getCrawlStats(apiKey: string, siteUrl: string) {
    return bingGet<unknown[]>("GetCrawlStats", { siteUrl }, apiKey);
  },
  getCrawlIssues(apiKey: string, siteUrl: string) {
    return bingGet<Array<{ Url?: string; HttpCode?: number; Issues?: string; InLinks?: number }>>(
      "GetCrawlIssues",
      { siteUrl },
      apiKey
    );
  },
  getFeeds(apiKey: string, siteUrl: string) {
    return bingGet<Array<{ Url?: string; Status?: string; UrlCount?: number; LastCrawled?: string }>>(
      "GetFeeds",
      { siteUrl },
      apiKey
    );
  },
  getUrlInfo(apiKey: string, siteUrl: string, url: string) {
    return bingGet<{ Url?: string; HttpStatus?: number; LastCrawledDate?: string; IsPage?: boolean }>(
      "GetUrlInfo",
      { siteUrl, url },
      apiKey
    );
  },
};
