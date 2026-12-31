export const TITLE_MIN = 30;
export const TITLE_MAX = 60;
export const DESCRIPTION_MIN = 70;
export const DESCRIPTION_MAX = 160;

export function lengthIssue(value: string | null | undefined, min: number, max: number) {
  if (!value || !value.trim()) return "missing" as const;
  if (value.length < min) return "short" as const;
  if (value.length > max) return "long" as const;
  return null;
}

export function keywordPresent(haystack: string | null | undefined, keyword: string | null | undefined) {
  if (!keyword) return false;
  if (!haystack) return false;
  return haystack.toLowerCase().includes(keyword.toLowerCase());
}

export function isLongTail(query: string) {
  return query.trim().split(/\s+/).filter(Boolean).length >= 3;
}

export function isQuickWin(position: number | null, impressions: number | null, threshold: number) {
  if (position === null || impressions === null) return false;
  return position >= 5 && position <= 20 && impressions >= threshold;
}
