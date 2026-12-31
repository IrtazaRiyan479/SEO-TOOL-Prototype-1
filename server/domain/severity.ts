export type Severity = "HIGH" | "MEDIUM" | "LOW";

const highRules = new Set([
  "noindex_wanted",
  "duplicate_money_page",
  "cannibalization",
  "not_indexed",
  "broken_canonical",
  "spend_hard_stop",
  "indexnow_rejected",
]);

const mediumRules = new Set([
  "title_missing",
  "title_length",
  "description_missing",
  "description_length",
  "h1_keyword",
  "focus_keyword_missing",
  "weak_ctr",
  "impression_loss",
  "orphan_money",
  "affiliate_disclosure",
]);

export function severityForRule(ruleId: string): Severity {
  if (highRules.has(ruleId)) return "HIGH";
  if (mediumRules.has(ruleId)) return "MEDIUM";
  return "LOW";
}
