export function ctrFromSameSource(input: {
  clicks: number | null;
  impressions: number | null;
  clicksSource: string | null;
  impressionsSource: string | null;
  clicksWindow: string | null;
  impressionsWindow: string | null;
}): number | null {
  if (input.clicks === null || input.impressions === null) return null;
  if (!input.clicksSource || input.clicksSource !== input.impressionsSource) return null;
  if (!input.clicksWindow || input.clicksWindow !== input.impressionsWindow) return null;
  if (input.impressions === 0) return null;
  return input.clicks / input.impressions;
}

export function missingIsNotZero(value: number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  return value;
}

export function impressionLoss(input: {
  current: number | null;
  previous: number | null;
  previousSynced: boolean;
}): { lost: boolean | null; delta: number | null } {
  if (!input.previousSynced || input.current === null || input.previous === null) {
    return { lost: null, delta: null };
  }
  return { lost: input.current < input.previous, delta: input.current - input.previous };
}

export function windowsEqualLength(
  aStart: Date,
  aEnd: Date,
  bStart: Date,
  bEnd: Date
) {
  const a = aEnd.getTime() - aStart.getTime();
  const b = bEnd.getTime() - bStart.getTime();
  return a === b;
}
