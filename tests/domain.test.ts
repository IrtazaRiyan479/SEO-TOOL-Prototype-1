import { describe, expect, it } from "vitest";

import { ctrFromSameSource, impressionLoss, missingIsNotZero } from "../server/domain/metrics";
import { cannibalizationWinner } from "../server/domain/cannibalization";
import { severityForRule } from "../server/domain/severity";
import { spendHardStop } from "../server/domain/spend";

describe("domain rules", () => {
  it("does not compute CTR across sources", () => {
    expect(
      ctrFromSameSource({
        clicks: 10,
        impressions: 100,
        clicksSource: "bing",
        impressionsSource: "gsc",
        clicksWindow: "a",
        impressionsWindow: "a",
      })
    ).toBeNull();
  });

  it("treats missing as not zero", () => {
    expect(missingIsNotZero(null)).toBeNull();
    expect(missingIsNotZero(0)).toBe(0);
  });

  it("does not treat an unsynced previous window as zero", () => {
    expect(impressionLoss({ current: 10, previous: null, previousSynced: false })).toEqual({
      lost: null,
      delta: null,
    });
  });

  it("picks the cannibalization winner by clicks then position", () => {
    const result = cannibalizationWinner([
      { url: "/a", clicks: 2, position: 8, impressions: 20 },
      { url: "/b", clicks: 9, position: 12, impressions: 30 },
    ]);
    expect(result.cannibalized).toBe(true);
    expect(result.winner).toBe("/b");
  });

  it("maps high severity rules", () => {
    expect(severityForRule("not_indexed")).toBe("HIGH");
    expect(severityForRule("missing_alt")).toBe("LOW");
  });

  it("hard-stops spend at the cap", () => {
    expect(spendHardStop(25, 25)).toBe(true);
    expect(spendHardStop(10, 25)).toBe(false);
  });
});
