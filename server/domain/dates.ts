export function resolveWindow(preset: string, customStart?: Date | null, customEnd?: Date | null) {
  const end = customEnd ?? new Date();
  if (preset === "custom" && customStart && customEnd) {
    return { start: customStart, end: customEnd, preset };
  }
  const days = preset === "7" ? 7 : preset === "90" ? 90 : 28;
  const start = new Date(end);
  start.setDate(end.getDate() - (days - 1));
  start.setHours(0, 0, 0, 0);
  return { start, end, preset: String(days) };
}

export function isoDate(value: Date) {
  return value.toISOString().slice(0, 10);
}

export function previousWindow(start: Date, end: Date) {
  const length = end.getTime() - start.getTime();
  const prevEnd = new Date(start.getTime() - 24 * 60 * 60 * 1000);
  const prevStart = new Date(prevEnd.getTime() - length);
  return { start: prevStart, end: prevEnd };
}
