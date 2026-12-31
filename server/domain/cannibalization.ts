export interface KeywordUrlStat {
  url: string;
  clicks: number | null;
  position: number | null;
  impressions: number | null;
}

export function cannibalizationWinner(rows: KeywordUrlStat[]) {
  const competing = rows.filter((row) => (row.impressions ?? 0) > 0);
  if (competing.length < 2) {
    return { cannibalized: false, winner: competing[0]?.url ?? null };
  }
  const sorted = [...competing].sort((a, b) => {
    const clickDelta = (b.clicks ?? -1) - (a.clicks ?? -1);
    if (clickDelta !== 0) return clickDelta;
    const aPos = a.position ?? Number.POSITIVE_INFINITY;
    const bPos = b.position ?? Number.POSITIVE_INFINITY;
    return aPos - bPos;
  });
  return { cannibalized: true, winner: sorted[0]?.url ?? null };
}

export function normalizeKeyword(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}
