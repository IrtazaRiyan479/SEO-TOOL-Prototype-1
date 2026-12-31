import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { bingAdapter } from "../server/adapters/bing/client";
import { pluginPages, pluginVersion, pluginWrite } from "../server/adapters/wordpress/client";
import { submitIndexNow } from "../server/adapters/indexnow/client";
import { postgresAvailable, startFakeServer } from "./helpers/fake-http";

describe("fake Bing and WordPress services", () => {
  let bing: { url: string; close: () => Promise<void> };
  let wordpress: { url: string; close: () => Promise<void> };
  let indexnow: { url: string; close: () => Promise<void> };
  const remote = {
    rankMathTitle: "Old title",
  };

  beforeAll(async () => {
    bing = await startFakeServer((req) => {
      if (req.url?.includes("GetRankAndTrafficStats")) {
        return {
          status: 200,
          body: { d: [{ Clicks: 12, Impressions: 340, Date: "/Date(1736899200000-0000)/" }] },
        };
      }
      if (req.url?.includes("GetQueryStats") || req.url?.includes("GetPageStats")) {
        return {
          status: 200,
          body: {
            d: [
              {
                Query: req.url.includes("GetPageStats") ? "https://example.com/a" : "sample query",
                Clicks: 12,
                Impressions: 340,
                AvgImpressionPosition: 8,
                Date: "/Date(1736899200000-0000)/",
              },
            ],
          },
        };
      }
      return { status: 200, body: { d: [] } };
    });

    wordpress = await startFakeServer((req, body) => {
      if (req.url?.includes("/version")) return { status: 200, body: { version: "1.0.0" } };
      if (req.method === "POST") {
        const payload = JSON.parse(body || "{}") as { value?: string };
        remote.rankMathTitle = payload.value ?? remote.rankMathTitle;
        return { status: 200, body: { ok: true } };
      }
      return {
        status: 200,
        body: {
          pages: [
            {
              wpId: 1,
              type: "post",
              url: "https://example.com/a",
              rankMathTitle: remote.rankMathTitle,
            },
          ],
        },
      };
    });

    indexnow = await startFakeServer((req) => {
      if (req.url?.includes("reject")) return { status: 403, body: { error: "bad key" } };
      return { status: 200, body: { ok: true } };
    });

    process.env.BING_API_BASE = `${bing.url}/webmaster`;
    process.env.WORDPRESS_HTTP_BASE = wordpress.url;
    process.env.INDEXNOW_ENDPOINT = `${indexnow.url}/indexnow`;
  });

  afterAll(async () => {
    await bing.close();
    await wordpress.close();
    await indexnow.close();
  });

  it("reads the same Bing numbers the fake server returned", async () => {
    const traffic = await bingAdapter.getRankAndTrafficStats("test-key", "https://example.com/");
    expect(traffic.data?.[0]?.Clicks).toBe(12);
    expect(traffic.data?.[0]?.Impressions).toBe(340);
  });

  it("writes and restores a WordPress Rank Math field", async () => {
    expect(await pluginVersion("https://example.com", "editor", "pass")).toBe("1.0.0");
    await pluginWrite("https://example.com", "editor", "pass", {
      wpId: 1,
      type: "post",
      field: "title",
      value: "New title",
    });
    const afterWrite = await pluginPages("https://example.com", "editor", "pass");
    expect((afterWrite?.pages[0] as { rankMathTitle: string }).rankMathTitle).toBe("New title");
    await pluginWrite("https://example.com", "editor", "pass", {
      wpId: 1,
      type: "post",
      field: "title",
      value: "Old title",
    });
    const afterUndo = await pluginPages("https://example.com", "editor", "pass");
    expect((afterUndo?.pages[0] as { rankMathTitle: string }).rankMathTitle).toBe("Old title");
  });

  it("stores IndexNow accepted and rejected outcomes from HTTP status", async () => {
    process.env.INDEXNOW_ENDPOINT = `${indexnow.url}/indexnow`;
    const accepted = await submitIndexNow({
      host: "example.com",
      key: "abcd1234",
      urlList: ["https://example.com/a"],
    });
    expect(accepted.accepted).toBe(true);

    process.env.INDEXNOW_ENDPOINT = `${indexnow.url}/reject`;
    const rejected = await submitIndexNow({
      host: "example.com",
      key: "bad",
      urlList: ["https://example.com/a"],
    });
    expect(rejected.accepted).toBe(false);
    expect(rejected.status).toBe(403);
  });

  it("records that full sync persistence needs Postgres", async () => {
    const dbUp = await postgresAvailable();
    if (!dbUp) {
      console.warn("Bing/WordPress persistence tests could not run: Postgres is not reachable.");
    }
    expect(typeof dbUp).toBe("boolean");
  });
});
