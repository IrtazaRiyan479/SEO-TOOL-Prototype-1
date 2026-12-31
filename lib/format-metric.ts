export const NOT_AVAILABLE = "Not available";

export function formatMetric(
  value: number | null | undefined,
  options?: { digits?: number; suffix?: string }
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return NOT_AVAILABLE;
  }
  const digits = options?.digits;
  const formatted =
    digits === undefined ? value.toLocaleString() : value.toFixed(digits);
  return options?.suffix ? `${formatted}${options.suffix}` : formatted;
}

export function formatDateRange(
  start: string | null | undefined,
  end: string | null | undefined
): string {
  if (!start || !end) return NOT_AVAILABLE;
  return `${start} to ${end}`;
}

export function formatSourceLine(input: {
  source?: string | null;
  windowStart?: string | null;
  windowEnd?: string | null;
  retrievedAt?: string | null;
}): string {
  if (!input.source) return NOT_AVAILABLE;
  const window = formatDateRange(input.windowStart, input.windowEnd);
  const retrieved = input.retrievedAt ? ` · retrieved ${input.retrievedAt}` : "";
  return `${input.source} · ${window}${retrieved}`;
}
